import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "bump:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  bump_channel_id: null,
  description: "",
  invite_url: "",
  cooldown_seconds: 7200,
  disboard_enabled: false,
  disboard_channel_id: null,
  premium_rewards_enabled: false,
  reward_role_id: null,
  reward_every: 5,
  reward_milestones: [
    { threshold: 5, coins: 250, xp: 100, enabled: true },
    { threshold: 10, coins: 600, xp: 250, enabled: true },
    { threshold: 25, coins: 1500, xp: 600, enabled: true },
    { threshold: 50, coins: 3500, xp: 1500, enabled: true },
    { threshold: 100, coins: 8000, xp: 3500, enabled: true }
  ]
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `bump:permission:${session.sessionId}:${guildId}`;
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
  for (const key of ["bump_channel_id", "disboard_channel_id"])
    if (key in config && config[key] !== null && (typeof config[key] !== "string" || !/^\d{17,20}$/.test(config[key]))) return "El ID del canal no es válido.";
  if ("description" in config && (typeof config.description !== "string" || config.description.length > 1000)) return "La descripción no puede superar los 1000 caracteres.";
  if ("invite_url" in config && (typeof config.invite_url !== "string" || config.invite_url.length > 2048 || (config.invite_url && !/^https:\/\/\//i.test(config.invite_url)))) return "El enlace de invitación debe ser una URL HTTPS válida.";
  if ("cooldown_seconds" in config && (!Number.isInteger(config.cooldown_seconds) || config.cooldown_seconds < 60 || config.cooldown_seconds > 604800)) return "El enfriamiento debe estar entre 1 minuto y 7 días.";
  if ("disboard_enabled" in config && typeof config.disboard_enabled !== "boolean") return "disboard_enabled debe ser booleano.";
  if ("premium_rewards_enabled" in config && typeof config.premium_rewards_enabled !== "boolean") return "premium_rewards_enabled debe ser booleano.";
  if ("reward_role_id" in config && config.reward_role_id !== null && (typeof config.reward_role_id !== "string" || !/^[0-9]{17,20}$/.test(config.reward_role_id))) return "El ID del rol de recompensa no es válido.";
  if ("reward_every" in config && (!Number.isInteger(config.reward_every) || config.reward_every < 2 || config.reward_every > 100)) return "La frecuencia de recompensa debe estar entre 2 y 100 bumps.";
  if ("reward_milestones" in config) {
    if (!Array.isArray(config.reward_milestones) || config.reward_milestones.length > 20) return "Puedes configurar hasta 20 hitos de recompensa.";
    const seen = new Set();
    for (const item of config.reward_milestones) {
      if (!item || !Number.isInteger(item.threshold) || item.threshold < 1 || item.threshold > 1000000 ||
          !Number.isSafeInteger(item.coins) || item.coins < 0 || item.coins > 1000000000 ||
          !Number.isSafeInteger(item.xp) || item.xp < 0 || item.xp > 1000000000 ||
          typeof item.enabled !== "boolean" || (!item.coins && !item.xp)) return "Revisa los importes y umbrales de las recompensas.";
      if (seen.has(item.threshold)) return "No puedes repetir un mismo hito.";
      seen.add(item.threshold);
    }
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
  try { return json(JSON.parse(raw)); } catch { return json({ error: "La configuración guardada no es válida." }, 500); }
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
