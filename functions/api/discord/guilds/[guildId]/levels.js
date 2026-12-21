import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "levels:config:";
const ACTION_INDEX_KEY = "levels:action:pending:index";
async function addActionToIndex(env,key){
 let keys=[];try{const v=JSON.parse(await controlKv(env, "AUTH_SESSIONS").get(ACTION_INDEX_KEY)||"[]");if(Array.isArray(v))keys=v}catch{}
 if(!keys.includes(key))keys.push(key);
 await controlKv(env, "AUTH_SESSIONS").put(ACTION_INDEX_KEY,JSON.stringify(keys.slice(-500)),{expirationTtl:604800});
}
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  xp_min: 15,
  xp_max: 25,
  message_cooldown_seconds: 60,
  level_up_channel_id: null,
  level_up_message: "¡{user} ha alcanzado el nivel {level}!",
  level_up_image_url: "",
  role_rewards: []
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `levels:permission:${session.sessionId}:${guildId}`;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  let guild = null;
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find((item) => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return { session, guild };
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  for (const key of Object.keys(config)) if (!Object.hasOwn(DEFAULT_CONFIG, key)) return "Campo no permitido: " + key;
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  if ("xp_min" in config && (!Number.isInteger(config.xp_min) || config.xp_min < 1 || config.xp_min > 1000)) return "La XP mínima debe estar entre 1 y 1000.";
  if ("xp_max" in config && (!Number.isInteger(config.xp_max) || config.xp_max < 1 || config.xp_max > 1000)) return "La XP máxima debe estar entre 1 y 1000.";
  if (config.xp_min !== undefined && config.xp_max !== undefined && config.xp_max < config.xp_min) return "La XP máxima no puede ser inferior a la mínima.";
  if ("message_cooldown_seconds" in config && (!Number.isInteger(config.message_cooldown_seconds) || config.message_cooldown_seconds < 10 || config.message_cooldown_seconds > 3600)) return "El cooldown debe estar entre 10 y 3600 segundos.";
  if ("level_up_channel_id" in config && config.level_up_channel_id !== null && (typeof config.level_up_channel_id !== "string" || !/^\d{17,20}$/.test(config.level_up_channel_id))) return "El canal de avisos no es válido.";
  if ("level_up_message" in config && (typeof config.level_up_message !== "string" || !config.level_up_message.trim() || config.level_up_message.length > 500)) return "El mensaje debe tener entre 1 y 500 caracteres.";
  if ("level_up_image_url" in config && (typeof config.level_up_image_url !== "string" || config.level_up_image_url.length > 2048 || (config.level_up_image_url && !/^https:\/\//i.test(config.level_up_image_url)))) return "La imagen debe utilizar una URL HTTPS válida de hasta 2048 caracteres.";
  if ("role_rewards" in config && (!Array.isArray(config.role_rewards) || config.role_rewards.length > 50 || config.role_rewards.some((item) => !item || !Number.isInteger(item.level) || item.level < 1 || item.level > 100000 || typeof item.roleId !== "string" || !/^\d{17,20}$/.test(item.roleId)) || new Set(config.role_rewards.map((item) => item.roleId)).size !== config.role_rewards.length)) return "Las recompensas deben ser una lista de hasta 50 roles válidos, sin duplicados.";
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

export async function onRequestPost({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const actorUserId = access.session.user?.id || access.session.discordUser?.id || access.session.userId || access.session.discordId;
  if (!/^\d{17,20}$/.test(actorUserId || "")) return json({ error: "No se pudo identificar tu cuenta de Discord. Vuelve a iniciar sesión." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const { targetUserId, operation } = body || {};
  const amount = body?.amount === undefined ? 0 : Number(body.amount);
  if (!/^\d{17,20}$/.test(targetUserId || "")) return json({ error: "Introduce un ID de usuario de Discord válido." }, 400);
  if (!["add", "remove", "reset"].includes(operation)) return json({ error: "Operación de XP no válida." }, 400);
  if (!Number.isSafeInteger(amount) || amount < 0 || amount > 1000000000 || (operation !== "reset" && amount < 1))
    return json({ error: "La cantidad debe estar entre 1 y 1.000.000.000 XP." }, 400);
  const actionId = crypto.randomUUID();
  const action = { actionId, guildId, targetUserId, actorUserId, operation, amount, status: "pending", createdAt: new Date().toISOString() };
  const actionKey = "levels:action:" + guildId + ":" + actionId;
  await controlKv(env, "AUTH_SESSIONS").put(actionKey, JSON.stringify(action), { expirationTtl: 60 * 60 * 24 * 7 });
  await addActionToIndex(env, actionKey);
  return json({ success: true, actionId, status: "pending", message: "Solicitud enviada a NEXUS BOT. Se aplicará en cuanto el bot la procese." }, 202);
}
