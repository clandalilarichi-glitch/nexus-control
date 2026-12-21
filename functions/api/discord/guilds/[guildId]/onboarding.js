import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "community:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const FIELDS = ["presentation_enabled", "presentation_channel_id", "presentation_prompt", "presentation_questions"];
const defaults = {
  presentation_enabled: false,
  presentation_channel_id: null,
  presentation_prompt: "¡Demos la bienvenida a {username}! Cuando quieras, cuéntanos algo sobre ti.",
  presentation_questions: "¿Cómo te llamas?\n¿Qué juegos o aficiones tienes?\n¿Qué te gustaría encontrar en esta comunidad?"
};

async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
  const guild = guilds.find(item => item.id === guildId);
  if (!guild) return { response: json({ error: "No tienes acceso a este servidor." }, 403) };
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { response: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return {};
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  try {
    const access = await authorize(request, env, guildId);
    if (access.response) return access.response;
    if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
    const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
    let config = {};
    if (raw) {
      try { config = JSON.parse(raw).config || {}; }
      catch { return json({ error: "La configuración guardada no es válida." }, 500); }
    }
    return json({ config: Object.fromEntries(FIELDS.map(key => [key, config[key] ?? defaults[key]])) });
  } catch (error) {
    console.error("[ONBOARDING] Error cargando configuración:", error);
    return json({ error: "No se pudo cargar la configuración de Onboarding." }, 502);
  }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  try {
    const access = await authorize(request, env, guildId);
    if (access.response) return access.response;
    if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
    let body;
    try { body = await request.json(); } catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some(key => !FIELDS.includes(key))) {
      return json({ error: "La configuración contiene campos no permitidos." }, 400);
    }
    if (body.presentation_enabled !== undefined && typeof body.presentation_enabled !== "boolean") {
      return json({ error: "El estado de Onboarding debe ser verdadero o falso." }, 400);
    }
    if (body.presentation_channel_id !== undefined && body.presentation_channel_id !== null &&
        (typeof body.presentation_channel_id !== "string" || !/^\d{17,20}$/.test(body.presentation_channel_id))) {
      return json({ error: "Selecciona un canal de Discord válido." }, 400);
    }
    for (const key of ["presentation_prompt", "presentation_questions"]) {
      if (body[key] !== undefined && (typeof body[key] !== "string" || body[key].length > 1000)) {
        return json({ error: "Los textos de presentación deben tener hasta 1000 caracteres." }, 400);
      }
    }
    const key = PREFIX + guildId;
    const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
    let current = {};
    if (raw) {
      try { current = JSON.parse(raw); } catch { return json({ error: "La configuración guardada no es válida." }, 500); }
    }
    const config = { ...(current.config || {}), ...body };
    if (config.presentation_enabled === true &&
        (typeof config.presentation_channel_id !== "string" || !/^\d{17,20}$/.test(config.presentation_channel_id))) {
      return json({ error: "Para activar Onboarding, selecciona un canal de presentaciones." }, 400);
    }
    const saved = { guildId, config, updatedAt: new Date().toISOString() };
    await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
    return json({ success: true, config: Object.fromEntries(FIELDS.map(field => [field, config[field] ?? defaults[field]])), updatedAt: saved.updatedAt });
  } catch (error) {
    console.error("[ONBOARDING] Error guardando configuración:", error);
    return json({ error: "No se pudo guardar la configuración de Onboarding." }, 502);
  }
}
