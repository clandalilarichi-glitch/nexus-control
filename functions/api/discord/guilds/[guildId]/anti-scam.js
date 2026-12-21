import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "anti-scam:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  log_channel_id: null,
  delete_suspicious_links: true,
  warn_member: true,
  block_shorteners: true,
  block_punycode: true,
  block_ip_hosts: true,
  detect_impersonation: true,
  blocked_domains: [],
  allowed_domains: [],
  excluded_role_ids: [],
  excluded_channel_ids: [],
  automatic_timeout: false,
  timeout_minutes: 10
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const key = "anti-scam:permission:" + session.sessionId + ":" + guildId;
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

function validDomains(value) {
  return Array.isArray(value) && value.length <= 100 && value.every(domain =>
    typeof domain === "string" && domain.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)
  );
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  if (Object.keys(config).some(key => !Object.hasOwn(DEFAULT_CONFIG, key))) return "La configuración contiene campos no permitidos.";
  for (const key of ["enabled","delete_suspicious_links","warn_member","block_shorteners","block_punycode","block_ip_hosts","detect_impersonation","automatic_timeout"]) {
    if (key in config && typeof config[key] !== "boolean") return key + " debe ser booleano.";
  }
  if ("log_channel_id" in config && config.log_channel_id !== null && (typeof config.log_channel_id !== "string" || !/^\d{17,20}$/.test(config.log_channel_id))) return "El canal de registros no es válido.";
  for (const key of ["blocked_domains","allowed_domains"]) if (key in config && !validDomains(config[key])) return "La lista de dominios no es válida: " + key;
  for (const key of ["excluded_role_ids","excluded_channel_ids"]) if (key in config && !validIds(config[key])) return "Las exclusiones no son válidas: " + key;
  if ("timeout_minutes" in config && (!Number.isInteger(config.timeout_minutes) || config.timeout_minutes < 1 || config.timeout_minutes > 40320)) return "La duración del timeout debe estar entre 1 y 40320 minutos.";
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
