import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const PREFIX = "calendar:config:";
const ADMIN = 0x8n;
const MANAGE = 0x20n;
const DEFAULT = {
  enabled: false,
  announcement_channel_id: null,
  staff_role_ids: [],
  premium_options: { expanded_limit: false, custom_reminder: false, reminder_minutes: 60 }
};

async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord." }, 401) };
  const key = "calendar:permission:" + session.sessionId + ":" + guildId;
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
  if (!guild.owner && (permissions & ADMIN) !== ADMIN && (permissions & MANAGE) !== MANAGE) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return { session, guild };
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "Configuración no válida.";
  const allowed = new Set(Object.keys(DEFAULT));
  for (const key of Object.keys(config)) if (!allowed.has(key)) return "Campo no permitido: " + key;
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  if ("announcement_channel_id" in config && config.announcement_channel_id !== null
    && (typeof config.announcement_channel_id !== "string" || !/^[0-9]{17,20}$/.test(config.announcement_channel_id))) return "El canal no es válido.";
  if ("staff_role_ids" in config && (!Array.isArray(config.staff_role_ids) || config.staff_role_ids.length > 30
    || config.staff_role_ids.some(id => typeof id !== "string" || !/^[0-9]{17,20}$/.test(id)))) return "Los roles autorizados no son válidos.";
  if ("premium_options" in config) {
    const options = config.premium_options;
    if (!options || typeof options !== "object" || Array.isArray(options)
      || Object.keys(options).some(key => !Object.hasOwn(DEFAULT.premium_options, key))) return "Las opciones PREMIUM no son válidas.";
    if ("expanded_limit" in options && typeof options.expanded_limit !== "boolean") return "expanded_limit debe ser booleano.";
    if ("custom_reminder" in options && typeof options.custom_reminder !== "boolean") return "custom_reminder debe ser booleano.";
    if ("reminder_minutes" in options && (!Number.isInteger(options.reminder_minutes) || options.reminder_minutes < 15 || options.reminder_minutes > 1440)) return "El recordatorio debe estar entre 15 y 1440 minutos.";
  }
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const id = params.guildId;
  if (!/^[0-9]{17,20}$/.test(id || "")) return json({ error: "ID de servidor no válido." }, 400);
  const auth = await authorize(request, env, id);
  if (auth.error) return auth.error;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + id);
  if (!raw) return json({ config: DEFAULT, updatedAt: null });
  try { return json(JSON.parse(raw)); } catch { return json({ error: "Configuración guardada no válida." }, 500); }
}

export async function onRequestPut({ request, env, params }) {
  const id = params.guildId;
  if (!/^[0-9]{17,20}$/.test(id || "")) return json({ error: "ID de servidor no válido." }, 400);
  const auth = await authorize(request, env, id);
  if (auth.error) return auth.error;
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  const error = validate(body);
  if (error) return json({ error }, 400);
  let current = { config: DEFAULT };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + id);
  if (raw) { try { current = JSON.parse(raw); } catch {} }
  const saved = {
    guildId: id,
    config: {
      ...DEFAULT,
      ...(current.config || {}),
      ...body,
      premium_options: { ...DEFAULT.premium_options, ...(current.config?.premium_options || {}), ...(body.premium_options || {}) }
    },
    updatedAt: new Date().toISOString()
  };
  await controlKv(env, "AUTH_SESSIONS").put(PREFIX + id, JSON.stringify(saved));
  return json({ success: true, ...saved });
}
