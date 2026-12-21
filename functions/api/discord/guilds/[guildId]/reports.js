import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "reports:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  report_channel_id: null,
  staff_role_ids: [],
  anonymous_reports: false,
  custom_categories: []
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const key = "reports:permission:" + session.sessionId + ":" + guildId;
  let guild = null;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return { session, guild };
}

function validIds(value) {
  return Array.isArray(value) && value.length <= 100 && value.every(id => typeof id === "string" && /^\d{17,20}$/.test(id));
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  if (Object.keys(config).some(key => !Object.hasOwn(DEFAULT_CONFIG,key))) return "La configuración contiene campos no permitidos.";
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  if ("anonymous_reports" in config && typeof config.anonymous_reports !== "boolean") return "anonymous_reports debe ser booleano.";
  if ("report_channel_id" in config && config.report_channel_id !== null && (typeof config.report_channel_id !== "string" || !/^\d{17,20}$/.test(config.report_channel_id))) return "El canal de reportes no es válido.";
  if (config.enabled === true && (typeof config.report_channel_id !== "string" || !/^\d{17,20}$/.test(config.report_channel_id))) return "Selecciona un canal privado para recibir los reportes.";
  if ("staff_role_ids" in config && !validIds(config.staff_role_ids)) return "Los roles del equipo de reportes no son válidos.";
  if ("custom_categories" in config && (!Array.isArray(config.custom_categories) || config.custom_categories.length > 20 || config.custom_categories.some(value => typeof value !== "string" || value.trim().length < 2 || value.trim().length > 40))) return "Las categorías personalizadas no son válidas.";
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  if (!raw) return json({ config: DEFAULT_CONFIG, updatedAt: null });
  try {
    const saved = JSON.parse(raw);
    return json({ config: { ...DEFAULT_CONFIG, ...(saved.config || {}) }, guildId, updatedAt: saved.updatedAt || null });
  } catch {
    return json({ error: "La configuración guardada no es válida." }, 500);
  }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  let body;
  try { body = await request.json(); } catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const error = validate(body);
  if (error) return json({ error }, 400);
  const key = PREFIX + guildId;
  let current = { config: DEFAULT_CONFIG };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) { try { current = JSON.parse(raw); } catch { current = { config: DEFAULT_CONFIG }; } }
  const config = { ...DEFAULT_CONFIG, ...(current.config || {}), ...body };
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved });
}
