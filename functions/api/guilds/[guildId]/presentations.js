import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";

const DEFAULT_QUESTIONS = [
  { label: "¿Cómo quieres que te llamemos?", required: true },
  { label: "¿Qué juegos o aficiones tienes?", required: false },
  { label: "¿Qué esperas encontrar en esta comunidad?", required: false }
];

const DEFAULT_MESSAGE = "¡Demos la bienvenida a {usuario}!";

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" }
  });
}

async function authorize(request, env, guildId) {
  if (!/^\d{15,22}$/.test(guildId)) {
    return { success: false, response: json({ success: false, message: "El identificador del servidor no es válido." }, 400) };
  }
  const result = await authorizeGuild(request, env, guildId);
  if (!result.success) {
    return { success: false, response: json({ success: false, message: result.error }, result.status || 500) };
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
         settings.title,
         settings.message_template,
         settings.questions,
         settings.wait_for_onboarding,
         modules.enabled AS module_enabled
       FROM guilds
       LEFT JOIN presentation_settings AS settings ON settings.guild_id = guilds.guild_id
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
        title: row.title || "Nueva presentación",
        message_template: row.message_template || DEFAULT_MESSAGE,
        questions: Array.isArray(row.questions) && row.questions.length ? row.questions : DEFAULT_QUESTIONS,
        wait_for_onboarding: Boolean(row.wait_for_onboarding)
      }
    });
  } catch (error) {
    console.error("Error cargando Presentaciones:", error);
    return json({ success: false, message: "No se pudo cargar la configuración de Presentaciones." }, 500);
  } finally {
    await client.end().catch(() => {});
  }
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorize(request, env, guildId);
  if (!access.success) return access.response;

  let body;
  try { body = await request.json(); } catch {
    return json({ success: false, message: "El contenido de la solicitud no es válido." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ success: false, message: "El contenido de la solicitud no es válido." }, 400);
  }

  const channelId = String(body.channel_id || "").trim();
  const title = String(body.title || "").trim();
  const message = String(body.message_template || "").trim();
  const questions = body.questions;

  if (typeof body.enabled !== "boolean" ||
      typeof body.wait_for_onboarding !== "boolean" ||
      (body.enabled && !/^\d{15,22}$/.test(channelId)) ||
      (channelId && !/^\d{15,22}$/.test(channelId)) ||
      !title || title.length > 256 ||
      !message || message.length > 1000 ||
      !Array.isArray(questions) || questions.length < 1 || questions.length > 5 ||
      questions.some(question =>
        !question || typeof question.label !== "string" ||
        !question.label.trim() || question.label.trim().length > 45 ||
        typeof question.required !== "boolean"
      )) {
    return json({ success: false, message: "Revisa el canal, el título, el mensaje y las preguntas. Puedes configurar entre 1 y 5 preguntas de hasta 45 caracteres." }, 400);
  }

  const normalizedQuestions = questions.map(question => ({
    label: question.label.trim(),
    required: question.required
  }));

  const client = getDatabase(env);
  try {
    await client.connect();
    const guild = await client.query("SELECT guild_id FROM guilds WHERE guild_id = $1", [guildId]);
    if (!guild.rowCount) {
      return json({ success: false, botPresent: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    }

    await client.query(
      `INSERT INTO presentation_settings
         (guild_id, enabled, channel_id, title, message_template, questions, wait_for_onboarding, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, NOW())
       ON CONFLICT (guild_id) DO UPDATE SET
         enabled = EXCLUDED.enabled,
         channel_id = EXCLUDED.channel_id,
         title = EXCLUDED.title,
         message_template = EXCLUDED.message_template,
         questions = EXCLUDED.questions,
         wait_for_onboarding = EXCLUDED.wait_for_onboarding,
         updated_at = NOW()`,
      [guildId, body.enabled, channelId || null, title, message, JSON.stringify(normalizedQuestions), body.wait_for_onboarding]
    );

    return json({
      success: true,
      message: "Configuración de Presentaciones guardada correctamente.",
      settings: {
        enabled: body.enabled,
        module_enabled: body.enabled,
        channel_id: channelId,
        title,
        message_template: message,
        questions: normalizedQuestions,
        wait_for_onboarding: body.wait_for_onboarding
      }
    });
  } catch (error) {
    console.error("Error guardando Presentaciones:", error);
    return json({ success: false, message: "No se pudo guardar la configuración de Presentaciones." }, 500);
  } finally {
    await client.end().catch(() => {});
  }
}
