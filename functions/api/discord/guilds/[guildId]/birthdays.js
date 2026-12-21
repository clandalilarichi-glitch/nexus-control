import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "birthdays:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const PERMANENT_PREMIUM_GUILD_IDS = new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);
const DEFAULT_CONFIG = {
  enabled: false, channel_id: null, role_id: null, reward_coins: 100,
  role_duration_hours: 24, timezone: "Europe/Madrid",
  message_title: "¡Feliz cumpleaños!",
  message_description: "Hoy celebramos el cumpleaños de {user}. ¡Que tengas un día increíble!"
};
const SNOWFLAKE = /^[0-9]{17,20}$/;

async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord." }, 401) };
  const key = "birthdays:permission:" + session.sessionId + ":" + guildId;
  let guild = null;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (cached) { try { guild = JSON.parse(cached); } catch {} }
  if (!guild) {
    const list = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = list.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: !!found.owner, permissions: found.permissions || "0" };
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
  const raw = await controlKv(env, "AUTH_SESSIONS").get("premium:override:" + guildId);
  if (!raw) return false;
  try { return JSON.parse(raw)?.status === "premium_permanent"; } catch { return false; }
}

function validTimezone(value) {
  if (typeof value !== "string" || value.length > 80) return false;
  try { new Intl.DateTimeFormat("en-US", { timeZone: value }).format(new Date()); return true; }
  catch { return false; }
}

function normalize(body, premium) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const allowed = ["enabled","channel_id","role_id","reward_coins","role_duration_hours","timezone","message_title","message_description"];
  if (Object.keys(body).some(key => !allowed.includes(key))) return null;
  if (typeof body.enabled !== "boolean") return null;
  if (body.channel_id !== null && body.channel_id !== undefined && !SNOWFLAKE.test(body.channel_id)) return null;
  if (body.role_id !== null && body.role_id !== undefined && !SNOWFLAKE.test(body.role_id)) return null;
  if (body.enabled && !body.channel_id) return null;
  if (!premium) return {
    enabled: body.enabled, channel_id: body.channel_id || null, role_id: body.role_id || null,
    reward_coins: 100, role_duration_hours: 24, timezone: "Europe/Madrid",
    message_title: DEFAULT_CONFIG.message_title, message_description: DEFAULT_CONFIG.message_description
  };
  const reward = Number(body.reward_coins);
  const duration = Number(body.role_duration_hours);
  if (!Number.isInteger(reward) || reward < 0 || reward > 1000000) return null;
  if (!Number.isInteger(duration) || duration < 1 || duration > 168) return null;
  if (!validTimezone(body.timezone)) return null;
  if (typeof body.message_title !== "string" || !body.message_title.trim() || body.message_title.length > 256) return null;
  if (typeof body.message_description !== "string" || !body.message_description.trim() || body.message_description.length > 4000) return null;
  return {
    enabled: body.enabled, channel_id: body.channel_id || null, role_id: body.role_id || null,
    reward_coins: reward, role_duration_hours: duration, timezone: body.timezone,
    message_title: body.message_title.trim(), message_description: body.message_description.trim()
  };
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!SNOWFLAKE.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const auth = await authorize(request, env, guildId);
  if (auth.error) return auth.error;
  const premium = await hasPremium(env, guildId);
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  let config = DEFAULT_CONFIG;
  let updatedAt = null;
  if (raw) {
    try { const saved = JSON.parse(raw); config = { ...DEFAULT_CONFIG, ...(saved.config || {}) }; updatedAt = saved.updatedAt || null; }
    catch { return json({ error: "La configuración guardada no es válida." }, 500); }
  }
  if (!premium) config = { ...config, reward_coins: 100, role_duration_hours: 24, timezone: "Europe/Madrid", message_title: DEFAULT_CONFIG.message_title, message_description: DEFAULT_CONFIG.message_description };
  return json({ guildId, config, updatedAt, isPremium: premium });
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!SNOWFLAKE.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const auth = await authorize(request, env, guildId);
  if (auth.error) return auth.error;
  if (!env.BOT_STATS_SECRET) return json({ error: "La integración segura con NEXUS BOT no está configurada." }, 503);
  const premium = await hasPremium(env, guildId);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  const config = normalize(body, premium);
  if (!config) return json({ error: premium ? "La configuración no es válida. Comprueba el canal, rol, recompensa, duración y zona horaria." : "Activa un canal de anuncios válido. FREE incluye recompensa básica y rol de cumpleaños durante 24 horas." }, 400);
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(PREFIX + guildId, JSON.stringify(saved));
  return json({ success: true, ...saved, isPremium: premium });
}
