import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX="boosters:config:";
const ADMINISTRATOR=0x8n,MANAGE_GUILD=0x20n;
const DEFAULT_CONFIG={
  enabled:false,
  announcement_channel_id:null,
  benefits_channel_id:null,
  booster_role_id:null,
  boost_start_message:"¡Gracias {user} por impulsar {server}! Ahora tenemos {boost_count} boosts.",
  boost_end_message:"Gracias por haber impulsado {server}, {user}. ¡Esperamos verte pronto de nuevo!",
  premium_rewards_enabled:false,
  reward_coins:250,
  reward_xp:100
};
async function authorizeGuild(request,env,guildId){
  const session=await getSession(request,env);
  if(!session)return {error:json({error:"Inicia sesión con Discord para continuar."},401)};
  const key=`boosters:permission:${session.sessionId}:${guildId}`;
  const cached=await controlKv(env, "AUTH_SESSIONS").get(key);
  let guild=null;
  if(cached){try{guild=JSON.parse(cached)}catch{guild=null}}
  if(!guild){
    const guilds=await discordFetch("/users/@me/guilds",session.accessToken);
    const found=guilds.find(item=>item.id===guildId);
    if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};
    guild={id:found.id,owner:Boolean(found.owner),permissions:found.permissions||"0"};
    await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});
  }
  const permissions=BigInt(guild.permissions||"0");
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD)
    return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  return {session,guild};
}
function validate(c){
  if(!c||typeof c!=="object"||Array.isArray(c))return "La configuración debe ser un objeto JSON.";
  const allowed=new Set(Object.keys(DEFAULT_CONFIG));
  for(const key of Object.keys(c))if(!allowed.has(key))return "Campo no permitido: "+key;
  if("enabled" in c&&typeof c.enabled!=="boolean")return "enabled debe ser booleano.";
  for(const key of ["announcement_channel_id","benefits_channel_id","booster_role_id"])
    if(key in c&&c[key]!==null&&(typeof c[key]!=="string"||!/^\d{17,20}$/.test(c[key])))return "El ID del canal no es válido.";
  for(const key of ["boost_start_message","boost_end_message"])
    if(key in c&&(typeof c[key]!=="string"||c[key].length>1000))return "Los mensajes no pueden superar los 1000 caracteres.";
  if("premium_rewards_enabled" in c&&typeof c.premium_rewards_enabled!=="boolean")return "premium_rewards_enabled debe ser booleano.";
  for(const key of ["reward_coins","reward_xp"])
    if(key in c&&(!Number.isInteger(c[key])||c[key]<0||c[key]>1000000))return "Las recompensas deben estar entre 0 y 1.000.000.";
  if(c.premium_rewards_enabled&&!(Number(c.reward_coins)>0||Number(c.reward_xp)>0))return "Activa al menos una recompensa para habilitar los beneficios PREMIUM.";
  return null;
}
export async function onRequestGet({request,env,params}){
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);if(access.error)return access.error;
  const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw)return json({config:DEFAULT_CONFIG,updatedAt:null});
  try{return json(JSON.parse(raw))}catch{return json({error:"La configuración guardada no es válida."},500)}
}
export async function onRequestPut({request,env,params}){
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);if(access.error)return access.error;
  let body;try{body=await request.json()}catch{return json({error:"El cuerpo debe ser JSON válido."},400)}
  const error=validate(body);if(error)return json({error},400);
  const key=PREFIX+guildId;let current={config:DEFAULT_CONFIG};
  const raw=await controlKv(env, "AUTH_SESSIONS").get(key);if(raw){try{current=JSON.parse(raw)}catch{current={config:DEFAULT_CONFIG}}}
  const config={...DEFAULT_CONFIG,...(current.config||{}),...body};
  const saved={guildId,config,updatedAt:new Date().toISOString()};
  await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(saved));
  return json({success:true,...saved});
}
