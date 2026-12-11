import { getDatabase } from "../../../lib/db.js";


import {
  readSession,
  createSessionCookie
} from "../../../lib/session.js";

function canManageGuild(guild) {
  if (guild.owner) return true;

  try {
    const permissions = BigInt(guild.permissions || "0");

    const ADMINISTRATOR = 0x8n;
    const MANAGE_GUILD = 0x20n;

    return (
      (permissions & ADMINISTRATOR) === ADMINISTRATOR ||
      (permissions & MANAGE_GUILD) === MANAGE_GUILD
    );
  } catch {
    return false;
  }
}

async function refreshAccessToken(session, env) {
  if (
    !session.refreshToken ||
    session.tokenExpiresAt > Date.now() + 60000
  ) {
    return session;
  }

  const response = await fetch(
    "https://discord.com/api/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        client_id: env.CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: session.refreshToken
      })
    }
  );

  const tokens = await response.json();

  if (!response.ok || !tokens.access_token) {
    throw new Error("No se pudo renovar la sesión de Discord.");
  }

  return {
    ...session,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token || session.refreshToken,
    tokenExpiresAt:
      Date.now() + (tokens.expires_in || 604800) * 1000
  };
}

export async function onRequestGet({ request, env }) {
  try {
    let session = await readSession(request, env);

    if (!session?.user || !session?.accessToken) {
      return Response.json(
        {
          success: false,
          authenticated: false
        },
        { status: 401 }
      );
    }

    session = await refreshAccessToken(session, env);

    const guildResponse = await fetch(
      "https://discord.com/api/users/@me/guilds",
      {
        headers: {
          Authorization: `Bearer ${session.accessToken}`
        }
      }
    );

    if (!guildResponse.ok) {
      throw new Error("No se pudieron obtener los servidores de Discord.");
    }

    const discordGuilds = await guildResponse.json();

    const manageableGuilds = discordGuilds.filter(canManageGuild);
    const client = getDatabase(env);
    let staffGuilds = [];

    try {
      await client.connect();
      const configured = await client.query(
        `SELECT g.guild_id, s.allowed_role_ids
         FROM guilds g
         INNER JOIN community_announcement_settings s ON s.guild_id = g.guild_id
         INNER JOIN module_settings m ON m.guild_id = g.guild_id AND m.module_key = 'community' AND m.enabled = TRUE
         WHERE s.enabled = TRUE AND jsonb_array_length(s.allowed_role_ids) > 0`
      );

      const guildMap = new Map(discordGuilds.map(guild => [guild.id, guild]));
      const candidates = configured.rows.filter(row => guildMap.has(row.guild_id));

      const checks = await Promise.all(candidates.map(async row => {
        try {
          const response = await fetch(
            `https://discord.com/api/users/@me/guilds/${row.guild_id}/member`,
            { headers: { Authorization: `Bearer ${session.accessToken}` } }
          );
          if (!response.ok) return null;
          const member = await response.json();
          const allowed = Array.isArray(row.allowed_role_ids) ? row.allowed_role_ids : [];
          if (!(member.roles || []).some(roleId => allowed.includes(roleId))) return null;
          return guildMap.get(row.guild_id);
        } catch {
          return null;
        }
      }));

      staffGuilds = checks.filter(Boolean);
    } catch (databaseError) {
      console.error("No se pudieron comprobar los roles de staff:", databaseError.message);
      staffGuilds = [];
    } finally {
      await client.end().catch(() => {});
    }

    const uniqueGuilds = new Map(
      [...manageableGuilds, ...staffGuilds].map(guild => [guild.id, guild])
    );

    const guilds = [...uniqueGuilds.values()].map((guild) => ({
      id: guild.id,
      name: guild.name,
      icon: guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`
        : null,
      owner: guild.owner,
      permissions: guild.permissions,
      canManage: canManageGuild(guild)
    }));

    const cookie = await createSessionCookie(session, env);

    return Response.json(
      {
        success: true,
        authenticated: true,
        user: session.user,
        guilds
      },
      {
        headers: {
          "Set-Cookie": cookie,
          "Cache-Control": "no-store"
        }
      }
    );
  } catch (error) {
    console.error("Error consultando la sesión:", error.message);

    return Response.json(
      {
        success: false,
        authenticated: false,
        message: "No se pudo comprobar la sesión de Discord."
      },
      { status: 401 }
    );
  }
}
