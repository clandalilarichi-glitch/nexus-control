import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "applications:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_QUESTIONS = ["¿Por qué quieres formar parte del equipo?","¿Qué experiencia tienes relacionada con este puesto?","¿Cuánto tiempo puedes dedicar al servidor?"];
const DEFAULT_POSITIONS = [
  { id:"moderador", name:"Moderador", description:"Moderación y convivencia de la comunidad.", role_id:null, enabled:true, questions:DEFAULT_QUESTIONS },
  { id:"soporte", name:"Soporte", description:"Ayuda a los miembros y resuelve dudas.", role_id:null, enabled:true, questions:DEFAULT_QUESTIONS },
  { id:"organizador-eventos", name:"Organizador de eventos", description:"Planificación y organización de actividades.", role_id:null, enabled:true, questions:DEFAULT_QUESTIONS },
  { id:"arbitro", name:"Árbitro", description:"Supervisión de competiciones y torneos.", role_id:null, enabled:true, questions:DEFAULT_QUESTIONS },
  { id:"relaciones-publicas", name:"Relaciones públicas", description:"Relaciones con otras comunidades y alianzas.", role_id:null, enabled:true, questions:DEFAULT_QUESTIONS },
  { id:"administrador", name:"Administrador", description:"Coordinación y gestión general del servidor.", role_id:null, enabled:true, questions:DEFAULT_QUESTIONS }
];
const DEFAULT_CONFIG = {
  enabled:false,
  panel_channel_id:null,
  ticket_category_id:null,
  staff_role_ids:[],
  positions:DEFAULT_POSITIONS,
  premium_options:{ automated_interviews:false, reminder_minutes:30 }
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error:json({ error:"Inicia sesión con Discord para continuar." },401) };
  const key = "applications:permission:" + session.sessionId + ":" + guildId;
  let guild = null;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds",session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error:json({ error:"No tienes acceso a este servidor." },403) };
    guild = { id:found.id, owner:Boolean(found.owner), permissions:found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{ expirationTtl:120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) return { error:json({ error:"Necesitas permisos para gestionar el servidor." },403) };
  return { session,guild };
}

function validSnowflake(value, optional = false) {
  return optional && (value === null || value === "") || typeof value === "string" && /^\d{17,20}$/.test(value);
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  if (Object.keys(config).some(key => !Object.hasOwn(DEFAULT_CONFIG,key))) return "La configuración contiene campos no permitidos.";
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  for (const key of ["panel_channel_id","ticket_category_id"]) if (key in config && !validSnowflake(config[key],true)) return "El canal configurado no es válido: " + key;
  if ("staff_role_ids" in config && (!Array.isArray(config.staff_role_ids) || config.staff_role_ids.length>100 || !config.staff_role_ids.every(id=>validSnowflake(id)))) return "Los roles del equipo no son válidos.";
  if ("positions" in config) {
    if (!Array.isArray(config.positions) || config.positions.length>100) return "La lista de puestos no es válida.";
    const ids = new Set();
    for (const position of config.positions) {
      if (!position || typeof position !== "object" || !/^[a-z0-9-]{2,64}$/.test(position.id || "") || ids.has(position.id)) return "Cada puesto debe tener un identificador único válido.";
      ids.add(position.id);
      if (typeof position.name !== "string" || position.name.trim().length<2 || position.name.trim().length>80) return "El nombre de cada puesto debe tener entre 2 y 80 caracteres.";
      if (typeof position.description !== "string" || position.description.length>500) return "La descripción de cada puesto no puede superar 500 caracteres.";
      if (typeof position.enabled !== "boolean") return "El estado de cada puesto debe ser booleano.";
      if (!validSnowflake(position.role_id,true)) return "El rol asignado a un puesto no es válido.";
      if (!Array.isArray(position.questions) || position.questions.length>5 || position.questions.some(question=>typeof question!=="string"||question.trim().length<5||question.trim().length>200)) return "Cada puesto puede tener hasta 5 preguntas de entre 5 y 200 caracteres.";
    }
  }
  if ("premium_options" in config) {
    const options = config.premium_options;
    if (!options || typeof options!=="object" || Array.isArray(options) || Object.keys(options).some(key=>!["automated_interviews","reminder_minutes"].includes(key))) return "Las opciones PREMIUM no son válidas.";
    if ("automated_interviews" in options && typeof options.automated_interviews!=="boolean") return "automated_interviews debe ser booleano.";
    if ("reminder_minutes" in options && (!Number.isInteger(options.reminder_minutes)||options.reminder_minutes<5||options.reminder_minutes>1440)) return "El recordatorio debe estar entre 5 y 1440 minutos.";
  }
  if (config.enabled === true && (!validSnowflake(config.panel_channel_id) || !Array.isArray(config.positions) || !config.positions.some(position=>position.enabled))) return "Selecciona un canal para el panel y activa al menos un puesto.";
  return null;
}

export async function onRequestGet({ request,env,params }) {
  const guildId=params.guildId;
  if (!/^\d{17,20}$/.test(guildId||"")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if (access.error) return access.error;
  const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+guildId);
  if (!raw) return json({config:DEFAULT_CONFIG,updatedAt:null});
  try { const saved=JSON.parse(raw); return json({config:{...DEFAULT_CONFIG,...(saved.config||{}),premium_options:{...DEFAULT_CONFIG.premium_options,...(saved.config?.premium_options||{})}},guildId,updatedAt:saved.updatedAt||null}); }
  catch { return json({error:"La configuración guardada no es válida."},500); }
}

export async function onRequestPut({ request,env,params }) {
  const guildId=params.guildId;
  if (!/^\d{17,20}$/.test(guildId||"")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if (access.error) return access.error;
  let body;
  try { body=await request.json(); } catch { return json({error:"El cuerpo debe ser JSON válido."},400); }
  const error=validate(body);
  if (error) return json({error},400);
  const key=PREFIX+guildId;
  let current={config:DEFAULT_CONFIG};
  const raw=await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) { try { current=JSON.parse(raw); } catch { current={config:DEFAULT_CONFIG}; } }
  const config={...DEFAULT_CONFIG,...(current.config||{}),...body,premium_options:{...DEFAULT_CONFIG.premium_options,...(current.config?.premium_options||{}),...(body.premium_options||{})}};
  const saved={guildId,config,updatedAt:new Date().toISOString()};
  await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(saved));
  return json({success:true,...saved});
}
