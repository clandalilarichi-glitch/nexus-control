
import { getDatabase } from "../../../../../lib/db.js";
import { authorizeGuild } from "../../../../../lib/discord-auth.js";

function validGuildId(guildId) {
  return /^\d{15,22}$/.test(guildId);
}

async function checkAuthorization(request, env, guildId) {
  const authorization = await authorizeGuild(
    request,
    env,
    guildId
  );

  if (authorization.success) {
    return null;
  }

  return Response.json({
    success: false,
    authenticated: authorization.status !== 401,
    message: authorization.error,
    ...(authorization.discordStatus
      ? { discordStatus: authorization.discordStatus }
      : {}),
    ...(authorization.discordResponse
      ? { discordResponse: authorization.discordResponse }
      : {}),
    ...(authorization.retryAfter
      ? { retryAfter: authorization.retryAfter }
      : {})
  }, {
    status: authorization.status || 500
  });
}

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guildId || "");

  if (!validGuildId(guildId)) {
    return Response.json({
      success: false,
      message: "El identificador del servidor no es válido."
    }, { status: 400 });
  }

  const authorizationError = await checkAuthorization(
    request,
    env,
    guildId
  );

  if (authorizationError) {
    return authorizationError;
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const guildResult = await client.query(
      `SELECT guild_id
       FROM guilds
       WHERE guild_id = $1
       LIMIT 1`,
      [guildId]
    );

    if (guildResult.rows.length === 0) {
      return Response.json({
        success: false,
        botPresent: false,
        message: "NEXUS BOT no está registrado en este servidor."
      }, { status: 409 });
    }

    await client.query(
      `INSERT INTO moderation_settings (
         guild_id,
         progressive_enabled
       )
       VALUES ($1, TRUE)
       ON CONFLICT (guild_id) DO NOTHING`,
      [guildId]
    );

    const result = await client.query(
      `SELECT progressive_enabled
       FROM moderation_settings
       WHERE guild_id = $1
       LIMIT 1`,
      [guildId]
    );

    return Response.json({
      success: true,
      settings: {
        progressive_enabled: Boolean(
          result.rows[0]?.progressive_enabled
        )
      }
    });

  } catch (error) {
    console.error(
      "Error consultando ajustes de moderación:",
      error
    );

    return Response.json({
      success: false,
      message: "No se pudo consultar la configuración de moderación."
    }, { status: 500 });

  } finally {
    await client.end().catch(() => {});
  }
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guildId || "");

  if (!validGuildId(guildId)) {
    return Response.json({
      success: false,
      message: "El identificador del servidor no es válido."
    }, { status: 400 });
  }

  const authorizationError = await checkAuthorization(
    request,
    env,
    guildId
  );

  if (authorizationError) {
    return authorizationError;
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({
      success: false,
      message: "Los datos enviados no son válidos."
    }, { status: 400 });
  }

  if (
    typeof body.progressive_enabled !== "boolean"
  ) {
    return Response.json({
      success: false,
      message: "El estado del sistema progresivo no es válido."
    }, { status: 400 });
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const guildResult = await client.query(
      `SELECT guild_id
       FROM guilds
       WHERE guild_id = $1
       LIMIT 1`,
      [guildId]
    );

    if (guildResult.rows.length === 0) {
      return Response.json({
        success: false,
        botPresent: false,
        message: "NEXUS BOT no está registrado en este servidor."
      }, { status: 409 });
    }

    const result = await client.query(
      `INSERT INTO moderation_settings (
         guild_id,
         progressive_enabled
       )
       VALUES ($1, $2)
       ON CONFLICT (guild_id)
       DO UPDATE SET
         progressive_enabled = EXCLUDED.progressive_enabled,
         updated_at = NOW()
       RETURNING progressive_enabled`,
      [
        guildId,
        body.progressive_enabled
      ]
    );

    return Response.json({
      success: true,
      message: "Configuración de moderación actualizada correctamente.",
      settings: {
        progressive_enabled: Boolean(
          result.rows[0].progressive_enabled
        )
      }
    });

  } catch (error) {
    console.error(
      "Error actualizando ajustes de moderación:",
      error
    );

    return Response.json({
      success: false,
      message: "No se pudo actualizar la configuración de moderación."
    }, { status: 500 });

  } finally {
    await client.end().catch(() => {});
  }
}
