import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "afk:config:";
const DEFAULT_CONFIG = {
  enabled: false,
  notify_mentions: true,
  auto_clear_on_message: true,
  mention_message: "",
  return_message: ""
};
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `afk:permission:${session.sessionId}:${guildId}`;
  let guild = null;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return { session };
}

async function hasPremium(env, guildId) {
  const raw = await controlKv(env, "AUTH_SESSIONS").get(`premium:override:${guildId}`);
  if (!raw) return false;
  try { return JSON.parse(raw)?.status === "premium_permanent"; }
  catch { return false; }
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  for (const key of Object.keys(config)) if (!Object.hasOwn(DEFAULT_CONFIG, key)) return "Campo no permitido: " + key;
  for (const key of ["enabled", "notify_mentions", "auto_clear_on_message"]) {
    if (key in config && typeof config[key] !== "boolean") return key + " debe ser booleano.";
  }
  for (const key of ["mention_message", "return_message"]) {
    if (key in config && (typeof config[key] !== "string" || config[key].length > 1500)) return key + " debe ser texto de hasta 1500 caracteres.";
  }
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  const isPremium = await hasPremium(env, guildId);
  if (!raw) return json({ config: DEFAULT_CONFIG, updatedAt: null, isPremium });
  try { return json({ ...JSON.parse(raw), isPremium }); }
  catch { return json({ error: "La configuración guardada no es válida." }, 500); }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  let body;
  try { body = await request.json(); }
  catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const error = validate(body);
  if (error) return json({ error }, 400);
  const isPremium = await hasPremium(env, guildId);
  if (!isPremium && ((body.mention_message || "").trim() || (body.return_message || "").trim())) {
    return json({ error: "Los mensajes AFK personalizados requieren NEXUS BOT PREMIUM." }, 403);
  }
  const key = PREFIX + guildId;
  let current = { config: DEFAULT_CONFIG };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) { try { current = JSON.parse(raw); } catch { current = { config: DEFAULT_CONFIG }; } }
  const saved = {
    guildId,
    config: { ...DEFAULT_CONFIG, ...(current.config || {}), ...body },
    updatedAt: new Date().toISOString()
  };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved, isPremium });
}
