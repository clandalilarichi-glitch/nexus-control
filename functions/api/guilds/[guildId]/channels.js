import { authorizeGuild } from "../../../../lib/discord-auth.js";

const API = "https://discord.com/api/v10";
const VIEW_CHANNEL = 1n << 10n;
const SEND_MESSAGES = 1n << 11n;
const EMBED_LINKS = 1n << 14n;
const ADMINISTRATOR = 1n << 3n;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" }
  });
}

function hasPermission(value, permission) {
  return (value & permission) === permission;
}

async function discordGet(path, token) {
  const response = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bot ${token}` }
  });
  const body = await response.text();
  let data;
  try { data = body ? JSON.parse(body) : null; } catch { data = null; }
  if (!response.ok) {
    const error = new Error(`Discord API: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function effectiveChannelPermissions(guildId, botId, channel, roles, memberRoles) {
  const roleMap = new Map(roles.map(role => [role.id, BigInt(role.permissions || "0")]));
  let permissions = roleMap.get(guildId) || 0n;
  for (const roleId of memberRoles) permissions |= roleMap.get(roleId) || 0n;

  if (hasPermission(permissions, ADMINISTRATOR)) {
    return { view: true, send: true, embed: true };
  }

  const overwrites = channel.permission_overwrites || [];
  const everyone = overwrites.find(item => item.id === guildId && item.type === 0);
  if (everyone) {
    permissions &= ~BigInt(everyone.deny || "0");
    permissions |= BigInt(everyone.allow || "0");
  }

  let roleDeny = 0n;
  let roleAllow = 0n;
  const roleIds = new Set(memberRoles);
  roleIds.add(guildId);
  for (const overwrite of overwrites) {
    if (overwrite.type === 0 && roleIds.has(overwrite.id) && overwrite.id !== guildId) {
      roleDeny |= BigInt(overwrite.deny || "0");
      roleAllow |= BigInt(overwrite.allow || "0");
    }
  }
  permissions &= ~roleDeny;
  permissions |= roleAllow;

  const memberOverwrite = overwrites.find(item => item.type === 1 && item.id === botId);
  if (memberOverwrite) {
    permissions &= ~BigInt(memberOverwrite.deny || "0");
    permissions |= BigInt(memberOverwrite.allow || "0");
  }

  return {
    view: hasPermission(permissions, VIEW_CHANNEL),
    send: hasPermission(permissions, SEND_MESSAGES),
    embed: hasPermission(permissions, EMBED_LINKS)
  };
}

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guildId || "");
  if (!/^\d{15,22}$/.test(guildId)) {
    return json({ success: false, message: "El identificador del servidor no es válido." }, 400);
  }

  const authorization = await authorizeGuild(request, env, guildId);
  if (!authorization.success) {
    return json({ success: false, message: authorization.error }, authorization.status || 500);
  }

  if (!env.DISCORD_BOT_TOKEN) {
    return json({ success: false, message: "Falta configurar el secreto DISCORD_BOT_TOKEN en Cloudflare." }, 503);
  }

  try {
    const bot = await discordGet("/users/@me", env.DISCORD_BOT_TOKEN);
    const [member, roles, channels] = await Promise.all([
      discordGet(`/guilds/${guildId}/members/${bot.id}`, env.DISCORD_BOT_TOKEN),
      discordGet(`/guilds/${guildId}/roles`, env.DISCORD_BOT_TOKEN),
      discordGet(`/guilds/${guildId}/channels`, env.DISCORD_BOT_TOKEN)
    ]);

    const botMember = member?.user?.id === bot?.id;
    if (!botMember) {
      return json({ success: false, botPresent: false, message: "NEXUS BOT no está en este servidor." }, 409);
    }

    const compatible = channels
      .filter(channel => channel && (channel.type === 0 || channel.type === 5))
      .map(channel => {
        const permissions = effectiveChannelPermissions(
          guildId,
          bot.id,
          channel,
          roles,
          member.roles || []
        );
        return { channel, permissions };
      })
      .filter(item => item.permissions.view && item.permissions.send)
      .sort((a, b) => {
        const categoryA = a.channel.parent_id || "";
        const categoryB = b.channel.parent_id || "";
        if (categoryA !== categoryB) return categoryA.localeCompare(categoryB);
        return (a.channel.position || 0) - (b.channel.position || 0);
      })
      .map(({ channel, permissions }) => ({
        id: channel.id,
        name: channel.name,
        type: channel.type === 5 ? "announcement" : "text",
        parent_id: channel.parent_id || null,
        can_embed_links: permissions.embed,
        position: channel.position || 0
      }));

    return json({ success: true, channels: compatible });
  } catch (error) {
    console.error("Error consultando canales Discord:", error.status || error.message);
    if (error.status === 401) {
      return json({ success: false, message: "El token del bot configurado en Cloudflare no es válido." }, 503);
    }
    if (error.status === 403 || error.status === 404) {
      return json({ success: false, botPresent: false, message: "NEXUS BOT no está en este servidor o no tiene acceso para consultar sus canales." }, 409);
    }
    if (error.status === 429) {
      return json({ success: false, message: "Discord está limitando temporalmente la consulta. Inténtalo de nuevo." }, 429);
    }
    return json({ success: false, message: "No se pudieron consultar los canales de Discord." }, 502);
  }
}
