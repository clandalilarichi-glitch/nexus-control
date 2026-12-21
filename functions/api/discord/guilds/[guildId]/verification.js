import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "verification:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  verification_channel_id: null,
  verified_role_id: "",
  unverified_role_id: "",
  log_channel_id: null,
  method: "buttons",
  question_prompt: "¿Cuánto es 3 + 4?",
  question_answer: "",
  max_attempts: 3,
  timeout_minutes: 10,
  auto_kick: false,
  block_suspicious_accounts: false,
  min_account_age_days: 7
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `verification:permission:${session.sessionId}:${guildId}`;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  let guild = null;
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD)
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  return { session, guild };
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  const allowed = new Set(Object.keys(DEFAULT_CONFIG));
  for (const key of Object.keys(config)) if (!allowed.has(key)) return "Campo no permitido: " + key;
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  for (const key of ["verification_channel_id", "log_channel_id"])
    if (key in config && config[key] !== null && (typeof config[key] !== "string" || !/^\d{17,20}$/.test(config[key]))) return "El ID del canal no es válido.";
  if ("verified_role_id" in config && typeof config.verified_role_id !== "string" && config.verified_role_id !== null) return "El ID del rol no es válido.";
  if ("unverified_role_id" in config && typeof config.unverified_role_id !== "string" && config.unverified_role_id !== null) return "El ID del rol sin verificar no es válido.";
  if (config.unverified_role_id && !/^\d{17,20}$/.test(config.unverified_role_id)) return "El ID del rol sin verificar no es válido.";
  if (config.verified_role_id && !/^\d{17,20}$/.test(config.verified_role_id)) return "El ID del rol no es válido.";
  if ("method" in config && !["buttons","captcha","questions"].includes(config.method)) return "El método de verificación no es válido.";
  if ("question_prompt" in config && (typeof config.question_prompt !== "string" || !config.question_prompt.trim() || config.question_prompt.length > 300)) return "La pregunta debe tener entre 1 y 300 caracteres.";
  if ("question_answer" in config && (typeof config.question_answer !== "string" || config.question_answer.length > 100)) return "La respuesta debe tener 100 caracteres o menos.";
  if (config.method === "questions" && config.enabled === true && !String(config.question_answer || "").trim()) return "Configura la respuesta correcta para el método de preguntas.";
  if ("max_attempts" in config && (!Number.isInteger(config.max_attempts) || config.max_attempts < 1 || config.max_attempts > 10)) return "Los intentos deben estar entre 1 y 10.";
  if ("timeout_minutes" in config && (!Number.isInteger(config.timeout_minutes) || config.timeout_minutes < 1 || config.timeout_minutes > 1440)) return "El tiempo debe estar entre 1 y 1440 minutos.";
  if ("auto_kick" in config && typeof config.auto_kick !== "boolean") return "auto_kick debe ser booleano.";
  if ("block_suspicious_accounts" in config && typeof config.block_suspicious_accounts !== "boolean") return "block_suspicious_accounts debe ser booleano.";
  if ("min_account_age_days" in config && (!Number.isInteger(config.min_account_age_days) || config.min_account_age_days < 0 || config.min_account_age_days > 365)) return "La edad mínima debe estar entre 0 y 365 días.";
  if (config.enabled === true) {
    if (typeof config.verification_channel_id !== "string" || !/^\d{17,20}$/.test(config.verification_channel_id)) return "Selecciona un canal de verificación válido.";
    if (typeof config.verified_role_id !== "string" || !/^\d{17,20}$/.test(config.verified_role_id)) return "Introduce un ID de rol verificado válido.";
    if (typeof config.unverified_role_id !== "string" || !/^\d{17,20}$/.test(config.unverified_role_id)) return "Introduce un ID de rol sin verificar válido.";
    if (config.unverified_role_id === config.verified_role_id) return "Los roles verificado y sin verificar deben ser distintos.";
  }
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
