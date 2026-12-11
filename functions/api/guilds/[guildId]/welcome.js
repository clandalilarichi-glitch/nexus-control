import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";

const DEFAULT_MESSAGE = "¡Bienvenido {usuario} a {servidor}! Ya somos {miembros} miembros.";

function json(data, status = 200) {
  return Response.json(data, { status });
}

async function authorize(request, env, guildId) {
  if (!/^\d{15,22}$/.test(guildId)) {
    return { success: false, response: json({ success: false, message: "El identificador del servidor no es válido." }, 400) };
  }

  const result = await authorizeGuild(request, env, guildId);
  if (!result.success) {
    return {
      success: false,
      response: json({ success: false, message: result.error }, result.status || 500)
    };
  }
  return { success: true };
}

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorize(request, env, guildId);
  if (!access.success) return access.response;

  const client = getDatabase(env);
  try {
    await client.connect();
    const result = await client.query(
      `SELECT
         settings.enabled,
         settings.channel_id,
         settings.message_template,
         settings.mention_member,
         settings.image_url,
         modules.enabled AS module_enabled
       FROM guilds
       LEFT JOIN welcome_settings AS settings ON settings.guild_id = guilds.guild_id
       LEFT JOIN module_settings AS modules
         ON modules.guild_id = guilds.guild_id AND modules.module_key = 'community'
       WHERE guilds.guild_id = $1`,
      [guildId]
    );

    if (!result.rows.length) {
      return json({ success: false, botPresent: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    }

    const row = result.rows[0];
    return json({
      success: true,
      settings: {
        enabled: Boolean(row.module_enabled && row.enabled),
        module_enabled: Boolean(row.module_enabled),
        channel_id: row.channel_id || "",
        message_template: row.message_template || DEFAULT_MESSAGE,
        mention_member: row.mention_member !== false,
        image_url: row.image_url || ""
      }
    });
  } catch (error) {
    console.error("Error cargando Bienvenidas:", error);
    return json({ success: false, message: "No se pudo cargar la configuración de Bienvenidas." }, 500);
  } finally {
    await client.end().catch(() => {});
  }
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorize(request, env, guildId);
  if (!access.success) return access.response;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, message: "El contenido de la solicitud no es válido." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ success: false, message: "El contenido de la solicitud no es válido." }, 400);
  }

  const channelId = String(body.channel_id || "").trim();
  const message = String(body.message_template ?? DEFAULT_MESSAGE);
  const imageUrl = String(body.image_url || "").trim();
  if (typeof body.enabled !== "boolean" ||
      typeof body.mention_member !== "boolean" ||
      (body.enabled && !/^\d{15,22}$/.test(channelId)) ||
      (channelId && !/^\d{15,22}$/.test(channelId)) ||
      !message.trim() || message.length > 2000 ||
      imageUrl.length > 1000) {
    return json({ success: false, message: "Revisa el canal, el mensaje, la mención y la imagen. El mensaje debe tener entre 1 y 2000 caracteres." }, 400);
  }

  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== "https:") throw new Error("URL no segura");
    } catch {
      return json({ success: false, message: "La imagen debe utilizar una URL HTTPS válida." }, 400);
    }
  }

  const client = getDatabase(env);
  try {
    await client.connect();
    const guild = await client.query("SELECT guild_id FROM guilds WHERE guild_id = $1", [guildId]);
    if (!guild.rowCount) {
      return json({ success: false, botPresent: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    }

    await client.query("BEGIN");
    await client.query(
      `INSERT INTO welcome_settings
         (guild_id, enabled, channel_id, message_template, mention_member, image_url, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (guild_id) DO UPDATE SET
         enabled = EXCLUDED.enabled,
         channel_id = EXCLUDED.channel_id,
         message_template = EXCLUDED.message_template,
         mention_member = EXCLUDED.mention_member,
         image_url = EXCLUDED.image_url,
         updated_at = NOW()`,
      [guildId, body.enabled, channelId || null, message, body.mention_member, imageUrl || null]
    );
    await client.query("COMMIT");

    return json({
      success: true,
      message: "Configuración de Bienvenidas guardada correctamente.",
      settings: {
        enabled: body.enabled,
        module_enabled: body.enabled,
        channel_id: channelId,
        message_template: message,
        mention_member: body.mention_member,
        image_url: imageUrl
      }
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Error guardando Bienvenidas:", error);
    return json({ success: false, message: "No se pudo guardar la configuración de Bienvenidas." }, 500);
  } finally {
    await client.end().catch(() => {});
  }
}
