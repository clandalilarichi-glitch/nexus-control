import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX="suggestions:config:";
const ADMINISTRATOR=0x8n;
const MANAGE_GUILD=0x20n;
const DEFAULT_CONFIG={enabled:false,channel_id:null,staff_role_ids:[],premium_options:{anonymous_suggestions:false,custom_categories:[],auto_close_negative_votes:false,negative_vote_threshold:10}};

async function authorizeGuild(request,env,guildId) {
  const session=await getSession(request,env);
  if(!session) return {error:json({error:"Inicia sesión con Discord para continuar."},401)};
  const key="suggestions:permission:"+session.sessionId+":"+guildId;
  let guild=null;
  const cached=await controlKv(env, "AUTH_SESSIONS").get(key);
  if(cached) {try{guild=JSON.parse(cached);}catch{guild=null;}}
  if(!guild) {
    const guilds=await discordFetch("/users/@me/guilds",session.accessToken);
    const found=guilds.find(item=>item.id===guildId);
    if(!found) return {error:json({error:"No tienes acceso a este servidor."},403)};
    guild={id:found.id,owner:Boolean(found.owner),permissions:found.permissions||"0"};
    await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});
  }
  const permissions=BigInt(guild.permissions||"0");
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD) return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  return {session,guild};
}

function validSnowflake(value,optional=false) {
  return optional&&(value===null||value==="")||typeof value==="string"&&/^\d{17,20}$/.test(value);
}
function validate(config) {
  if(!config||typeof config!=="object"||Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  if(Object.keys(config).some(key=>!Object.hasOwn(DEFAULT_CONFIG,key))) return "La configuración contiene campos no permitidos.";
  if("enabled" in config&&typeof config.enabled!=="boolean") return "enabled debe ser booleano.";
  if("channel_id" in config&&!validSnowflake(config.channel_id,true)) return "El canal de sugerencias no es válido.";
  if("staff_role_ids" in config&&(!Array.isArray(config.staff_role_ids)||config.staff_role_ids.length>100||!config.staff_role_ids.every(id=>validSnowflake(id)))) return "Los roles del equipo no son válidos.";
  if("premium_options" in config) {
    const options=config.premium_options;
    if(!options||typeof options!=="object"||Array.isArray(options)||Object.keys(options).some(key=>!["anonymous_suggestions","custom_categories","auto_close_negative_votes","negative_vote_threshold"].includes(key))) return "Las opciones PREMIUM no son válidas.";
    if("anonymous_suggestions" in options&&typeof options.anonymous_suggestions!=="boolean") return "anonymous_suggestions debe ser booleano.";
    if("auto_close_negative_votes" in options&&typeof options.auto_close_negative_votes!=="boolean") return "auto_close_negative_votes debe ser booleano.";
    if("negative_vote_threshold" in options&&(!Number.isInteger(options.negative_vote_threshold)||options.negative_vote_threshold<3||options.negative_vote_threshold>1000)) return "El umbral de votos negativos debe estar entre 3 y 1000.";
    if("custom_categories" in options&&(!Array.isArray(options.custom_categories)||options.custom_categories.length>30||options.custom_categories.some(value=>typeof value!=="string"||value.trim().length<2||value.trim().length>40))) return "Las categorías personalizadas no son válidas.";
  }
  if(config.enabled===true&&!validSnowflake(config.channel_id)) return "Selecciona un canal para publicar las sugerencias.";
  return null;
}

export async function onRequestGet({request,env,params}) {
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||"")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error) return access.error;
  const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw) return json({config:DEFAULT_CONFIG,updatedAt:null});
  try {const saved=JSON.parse(raw);return json({config:{...DEFAULT_CONFIG,...(saved.config||{}),premium_options:{...DEFAULT_CONFIG.premium_options,...(saved.config?.premium_options||{})}},guildId,updatedAt:saved.updatedAt||null});}
  catch{return json({error:"La configuración guardada no es válida."},500);}
}

export async function onRequestPut({request,env,params}) {
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||"")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error) return access.error;
  let body;
  try{body=await request.json();}catch{return json({error:"El cuerpo debe ser JSON válido."},400);}
  const error=validate(body);
  if(error) return json({error},400);
  const key=PREFIX+guildId;
  let current={config:DEFAULT_CONFIG};
  const raw=await controlKv(env, "AUTH_SESSIONS").get(key);
  if(raw){try{current=JSON.parse(raw);}catch{current={config:DEFAULT_CONFIG};}}
  const config={...DEFAULT_CONFIG,...(current.config||{}),...body,premium_options:{...DEFAULT_CONFIG.premium_options,...(current.config?.premium_options||{}),...(body.premium_options||{})}};
  const saved={guildId,config,updatedAt:new Date().toISOString()};
  await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(saved));
  return json({success:true,...saved});
}
