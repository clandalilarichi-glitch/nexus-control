import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "automations:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const PERMANENT_PREMIUM_GUILD_IDS = new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);
const DEFAULT_CONFIG = { enabled: false, rules: [] };
const TRIGGERS = new Set(["member.join", "member.leave", "message.contains", "voice.join", "voice.leave"]);
const ACTIONS = new Set(["send_embed", "send_dm", "add_role", "remove_role"]);
const SNOWFLAKE = /^[0-9]{17,20}$/;

async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord." }, 401) };
  const key = "automations:permission:" + session.sessionId + ":" + guildId;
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

function validText(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.length <= max;
}

function validateConfig(config, premium) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "Configuración no válida.";
  if (Object.keys(config).some(key => !["enabled", "rules"].includes(key))) return "La configuración contiene campos no permitidos.";
  if (typeof config.enabled !== "boolean" || !Array.isArray(config.rules)) return "Debes indicar el estado y la lista de reglas.";
  if (config.rules.length > (premium ? 20 : 3)) return premium ? "El límite es de 20 reglas." : "FREE permite hasta 3 reglas.";
  const ids = new Set();
  for (const rule of config.rules) {
    if (!rule || typeof rule !== "object" || Array.isArray(rule)) return "Hay una regla con formato incorrecto.";
    if (!/^[a-zA-Z0-9_-]{6,40}$/.test(rule.id || "") || ids.has(rule.id)) return "El identificador de una regla no es válido o está duplicado.";
    ids.add(rule.id);
    if (!validText(rule.name, 2, 60)) return "Cada regla necesita un nombre de entre 2 y 60 caracteres.";
    if (typeof rule.enabled !== "boolean" || !TRIGGERS.has(rule.trigger)) return "El activador de una regla no es válido.";
    if (!Array.isArray(rule.actions) || rule.actions.length < 1 || rule.actions.length > (premium ? 5 : 1)) {
      return premium ? "Cada regla PREMIUM admite de 1 a 5 acciones." : "Cada regla FREE admite una acción.";
    }
    const cooldown = Number(rule.cooldown_seconds ?? 60);
    if (!Number.isInteger(cooldown) || (premium ? (cooldown < 10 || cooldown > 86400) : cooldown !== 60)) {
      return premium ? "El enfriamiento debe estar entre 10 y 86400 segundos." : "FREE utiliza un enfriamiento fijo de 60 segundos.";
    }
    if (rule.trigger === "message.contains" && !validText(rule.keyword, 2, 100)) return "El activador por mensaje necesita una palabra o frase de 2 a 100 caracteres.";
    if (rule.channel_id !== null && rule.channel_id !== undefined && !SNOWFLAKE.test(rule.channel_id)) return "El canal de la regla no es válido.";
    for (const action of rule.actions) {
      if (!action || typeof action !== "object" || !ACTIONS.has(action.type)) return "Hay una acción no admitida.";
      if (action.type === "send_embed") {
        if (!SNOWFLAKE.test(action.channel_id || "") || !validText(action.title, 1, 200) || !validText(action.description, 1, 4000)) return "El embed necesita canal, título y descripción válidos.";
      } else if (action.type === "send_dm") {
        if (!validText(action.message, 1, 1500)) return "El mensaje privado debe tener entre 1 y 1500 caracteres.";
      } else {
        if (!SNOWFLAKE.test(action.role_id || "")) return "La acción de rol necesita un ID de rol válido.";
        if (rule.trigger === "member.leave") return "No se pueden asignar ni retirar roles después de que un miembro abandone el servidor.";
      }
    }
  }
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!SNOWFLAKE.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const auth = await authorize(request, env, guildId);
  if (auth.error) return auth.error;
  const premium = await hasPremium(env, guildId);
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  if (!raw) return json({ guildId, config: DEFAULT_CONFIG, updatedAt: null, isPremium: premium, limits: { rules: premium ? 20 : 3, actionsPerRule: premium ? 5 : 1 } });
  try {
    const saved = JSON.parse(raw);
    return json({ guildId, config: saved.config || DEFAULT_CONFIG, updatedAt: saved.updatedAt || null, isPremium: premium, limits: { rules: premium ? 20 : 3, actionsPerRule: premium ? 5 : 1 } });
  } catch { return json({ error: "La configuración guardada no es válida." }, 500); }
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
  const error = validateConfig(body, premium);
  if (error) return json({ error }, 400);
  const saved = {
    guildId,
    config: {
      enabled: body.enabled,
      rules: body.rules.map(rule => ({
        id: rule.id,
        name: rule.name.trim(),
        enabled: rule.enabled,
        trigger: rule.trigger,
        keyword: rule.trigger === "message.contains" ? rule.keyword.trim() : "",
        channel_id: rule.channel_id || null,
        cooldown_seconds: Number(rule.cooldown_seconds ?? 60),
        actions: rule.actions.map(action => action.type === "send_embed"
          ? { type: action.type, channel_id: action.channel_id, title: action.title.trim(), description: action.description.trim() }
          : action.type === "send_dm"
            ? { type: action.type, message: action.message.trim() }
            : { type: action.type, role_id: action.role_id })
      }))
    },
    updatedAt: new Date().toISOString()
  };
  await controlKv(env, "AUTH_SESSIONS").put(PREFIX + guildId, JSON.stringify(saved));
  return json({ success: true, ...saved, isPremium: premium, limits: { rules: premium ? 20 : 3, actionsPerRule: premium ? 5 : 1 } });
}
