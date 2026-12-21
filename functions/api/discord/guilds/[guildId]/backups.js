import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "backups:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const PERMANENT_PREMIUM_GUILD_IDS = new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);
const DEFAULT_CONFIG = { enabled: true, scheduled_enabled: false, interval_hours: 24, retention_count: 5 };
const SNOWFLAKE = /^[0-9]{17,20}$/;

async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord." }, 401) };
  const key = "backups:permission:" + session.sessionId + ":" + guildId;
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

function normalize(body, premium) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  if (Object.keys(body).some(key => !["enabled", "scheduled_enabled", "interval_hours", "retention_count"].includes(key))) return null;
  if (typeof body.enabled !== "boolean" || typeof body.scheduled_enabled !== "boolean") return null;
  const interval = Number(body.interval_hours);
  const retention = Number(body.retention_count);
  if (![24, 168].includes(interval) || ![5, 10, 20].includes(retention)) return null;
  if (body.scheduled_enabled && !premium) return null;
  if (!premium && (interval !== 24 || retention !== 5)) return null;
  return { enabled: body.enabled, scheduled_enabled: premium && body.scheduled_enabled, interval_hours: interval, retention_count: premium ? retention : 5 };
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
  if (!premium) config = { ...config, scheduled_enabled: false, interval_hours: 24, retention_count: 5 };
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
  if (!config) return json({ error: premium ? "La configuración no es válida." : "FREE permite copias manuales. La programación y retención ampliada requieren PREMIUM." }, 400);
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(PREFIX + guildId, JSON.stringify(saved));
  return json({ success: true, ...saved, isPremium: premium });
}
