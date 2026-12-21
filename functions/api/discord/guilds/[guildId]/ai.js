import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "ai:config:";
const DEFAULT_CONFIG = {
  enabled: false,
  channel_id: null,
  free_daily_limit: 5,
  premium_daily_limit: 50,
  premium_system_prompt: "",
  premium_temperature: 0.7
};
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

// Keep the panel aligned with NEXUS BOT's built-in permanent-premium servers.
const PERMANENT_PREMIUM_GUILD_IDS = new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const key = `ai:permission:${session.sessionId}:${guildId}`;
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
  return { session };
}

async function hasPremium(env, guildId) {
  if (PERMANENT_PREMIUM_GUILD_IDS.has(guildId)) return true;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(`premium:override:${guildId}`);
  if (!raw) return false;
  try { return JSON.parse(raw)?.status === "premium_permanent"; }
  catch { return false; }
}

function validSnowflake(value, optional = false) {
  return optional && (value === null || value === "") || typeof value === "string" && /^\d{17,20}$/.test(value);
}

function validate(config, premium) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  const allowed = premium
    ? Object.keys(DEFAULT_CONFIG)
    : ["enabled", "channel_id", "free_daily_limit"];
  if (Object.keys(config).some(key => !allowed.includes(key))) return "La configuración contiene campos no permitidos.";
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  if ("channel_id" in config && !validSnowflake(config.channel_id, true)) return "El canal no es válido.";
  if ("free_daily_limit" in config && (!Number.isInteger(config.free_daily_limit) || config.free_daily_limit < 1 || config.free_daily_limit > 10)) return "El límite FREE debe estar entre 1 y 10 preguntas diarias.";
  if ("premium_daily_limit" in config && (!Number.isInteger(config.premium_daily_limit) || config.premium_daily_limit < 10 || config.premium_daily_limit > 200)) return "El límite PREMIUM debe estar entre 10 y 200 preguntas diarias.";
  if ("premium_system_prompt" in config && (typeof config.premium_system_prompt !== "string" || config.premium_system_prompt.length > 1200)) return "Las instrucciones PREMIUM no pueden superar 1200 caracteres.";
  if ("premium_temperature" in config && (typeof config.premium_temperature !== "number" || config.premium_temperature < 0 || config.premium_temperature > 1.2)) return "La temperatura PREMIUM debe estar entre 0 y 1,2.";
  return null;
}

function mergeConfig(saved) {
  return {
    ...DEFAULT_CONFIG,
    ...(saved || {})
  };
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  const isPremium = await hasPremium(env, guildId);
  if (!raw) return json({ config: DEFAULT_CONFIG, updatedAt: null, isPremium });
  try {
    const saved = JSON.parse(raw);
    return json({ config: mergeConfig(saved.config), guildId, updatedAt: saved.updatedAt || null, isPremium });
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
  try { body = await request.json(); }
  catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const premium = await hasPremium(env, guildId);
  const error = validate(body, premium);
  if (error) return json({ error }, 400);
  const key = PREFIX + guildId;
  let current = { config: DEFAULT_CONFIG };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) { try { current = JSON.parse(raw); } catch { current = { config: DEFAULT_CONFIG }; } }
  const config = mergeConfig({ ...(current.config || {}), ...body });
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved, isPremium: premium });
}
