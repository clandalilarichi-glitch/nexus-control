import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "votes:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  enabled: false,
  vote_channel_id: null,
  image_url: "",
  show_public_notice: true
};

async function authorizeGuild(request,env,guildId) {
  const session = await getSession(request,env);
  if(!session) return {error:json({error:"Inicia sesión con Discord para continuar."},401)};
  const cacheKey = "votes:permission:"+session.sessionId+":"+guildId;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  let guild = null;
  if(cached){try{guild=JSON.parse(cached);}catch{guild=null;}}
  if(!guild){
    const guilds=await discordFetch("/users/@me/guilds",session.accessToken);
    const found=guilds.find(item=>item.id===guildId);
    if(!found) return {error:json({error:"No tienes acceso a este servidor."},403)};
    guild={id:found.id,owner:Boolean(found.owner),permissions:found.permissions||"0"};
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey,JSON.stringify(guild),{expirationTtl:120});
  }
  const permissions=BigInt(guild.permissions||"0");
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD)
    return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  return {session,guild};
}

function validate(config) {
  if(!config||typeof config!=="object"||Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  const allowed=new Set(Object.keys(DEFAULT_CONFIG));
  for(const key of Object.keys(config)) if(!allowed.has(key)) return "Campo no permitido: "+key;
  if("enabled" in config&&typeof config.enabled!=="boolean") return "enabled debe ser booleano.";
  if("show_public_notice" in config&&typeof config.show_public_notice!=="boolean") return "show_public_notice debe ser booleano.";
  if("vote_channel_id" in config&&config.vote_channel_id!==null&&(typeof config.vote_channel_id!=="string"||!/^\d{17,20}$/.test(config.vote_channel_id))) return "El ID del canal no es válido.";
  if("image_url" in config&&(typeof config.image_url!=="string"||config.image_url.length>2048||(config.image_url&&!/^https:\/\//i.test(config.image_url)))) return "La imagen debe ser una URL HTTPS válida de hasta 2048 caracteres.";
  return null;
}

export async function onRequestGet({request,env,params}) {
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||"")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error) return access.error;
  const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw) return json({config:DEFAULT_CONFIG,updatedAt:null});
  try{return json(JSON.parse(raw));}catch{return json({error:"La configuración guardada no es válida."},500);}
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
  const config={...DEFAULT_CONFIG,...(current.config||{}),...body};
  const saved={guildId,config,updatedAt:new Date().toISOString()};
  await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(saved));
  return json({success:true,...saved});
}
