import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "tickets:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  panel_channel_id: null,
  category_id: null,
  open_channel_id: null,
  closed_channel_id: null,
  staff_role_ids: [],
  management_role_ids: [],
  support_role_ids: [],
  reports_role_ids: [],
  questions_role_ids: [],
  partners_role_ids: [],
  category_roles_configured: false,
  log_channel_id: null,
  image_url: "",
  panel_title: "Centro de tickets",
  panel_description: "Selecciona el tipo de solicitud que necesitas abrir.",
  support_enabled: true,
  reports_enabled: true,
  questions_enabled: true,
  partners_enabled: false
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `tickets:permission:${session.sessionId}:${guildId}`;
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
  for (const key of ["enabled", "support_enabled", "reports_enabled", "questions_enabled", "partners_enabled"]) {
    if (key in config && typeof config[key] !== "boolean") return key + " debe ser booleano.";
  }
  for (const key of ["panel_channel_id", "category_id", "open_channel_id", "closed_channel_id", "log_channel_id"]) {
    if (key in config && config[key] !== null && (typeof config[key] !== "string" || !/^\d{17,20}$/.test(config[key]))) return key + " no es un ID de Discord válido.";
  }
  for (const key of ["staff_role_ids", "management_role_ids", "support_role_ids", "reports_role_ids", "questions_role_ids", "partners_role_ids"]) {
    if (key in config && (!Array.isArray(config[key]) || config[key].length > 20 || config[key].some(id => typeof id !== "string" || !/^\d{17,20}$/.test(id)) || new Set(config[key]).size !== config[key].length)) return "Selecciona hasta 20 roles válidos por categoría, sin duplicados.";
  }
  for (const key of ["panel_title", "panel_description"]) {
    if (key in config && (typeof config[key] !== "string" || !config[key].trim() || config[key].length > (key === "panel_title" ? 80 : 1000))) return key + " contiene un texto no válido.";
  }
  if ("image_url" in config && (typeof config.image_url !== "string" || config.image_url.length > 2048 || (config.image_url && !/^https:\/\//i.test(config.image_url)))) return "La imagen debe utilizar una URL HTTPS válida de hasta 2048 caracteres.";
  if (config.enabled === true && (!/^\d{17,20}$/.test(config.panel_channel_id || "") || !/^\d{17,20}$/.test(config.category_id || ""))) return "Selecciona el canal del panel y la categoría donde se crearán los tickets.";
  if (config.enabled === true && !["support_enabled", "reports_enabled", "questions_enabled", "partners_enabled"].some(key => config[key] === true)) return "Activa al menos un tipo de ticket.";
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
  config.staff_role_ids = [...new Set([...(config.management_role_ids || []), ...(config.support_role_ids || []), ...(config.reports_role_ids || []), ...(config.questions_role_ids || []), ...(config.partners_role_ids || [])])];
  config.category_roles_configured = true;
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved });
}
