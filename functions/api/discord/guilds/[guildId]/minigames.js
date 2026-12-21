import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch,getSession,json } from "../../../../_lib/auth.js";

const PREFIX="minigames:config:";
const ADMINISTRATOR=0x8n;
const MANAGE_GUILD=0x20n;
const DEFAULT_CONFIG={
  enabled:false,
  channel_id:null,
  free_rewards:{win_coins:20,win_xp:10,draw_coins:5,draw_xp:2},
  premium_options:{cooldown_seconds:20,daily_limit:30,win_coins:35,win_xp:15,draw_coins:10,draw_xp:5}
};
async function authorizeGuild(request,env,guildId){
  const session=await getSession(request,env);
  if(!session)return{error:json({error:"Inicia sesión con Discord para continuar."},401)};
  const key="minigames:permission:"+session.sessionId+":"+guildId;
  let guild=null;
  const cached=await controlKv(env, "AUTH_SESSIONS").get(key);
  if(cached){try{guild=JSON.parse(cached);}catch{guild=null;}}
  if(!guild){
    const guilds=await discordFetch("/users/@me/guilds",session.accessToken);
    const found=guilds.find(item=>item.id===guildId);
    if(!found)return{error:json({error:"No tienes acceso a este servidor."},403)};
    guild={id:found.id,owner:Boolean(found.owner),permissions:found.permissions||"0"};
    await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});
  }
  const permissions=BigInt(guild.permissions||"0");
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD)return{error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  return{session,guild};
}
function validSnowflake(value,optional=false){return optional&&(value===null||value==="")||typeof value==="string"&&/^\d{17,20}$/.test(value);}
function validInteger(value,min,max){return Number.isInteger(value)&&value>=min&&value<=max;}
function validate(config){
  if(!config||typeof config!=="object"||Array.isArray(config))return"La configuración debe ser un objeto JSON.";
  if(Object.keys(config).some(key=>!Object.hasOwn(DEFAULT_CONFIG,key)))return"La configuración contiene campos no permitidos.";
  if("enabled" in config&&typeof config.enabled!=="boolean")return"enabled debe ser booleano.";
  if("channel_id" in config&&!validSnowflake(config.channel_id,true))return"El canal de minijuegos no es válido.";
  if("free_rewards" in config){
    const rewards=config.free_rewards;
    if(!rewards||typeof rewards!=="object"||Array.isArray(rewards)||Object.keys(rewards).some(key=>!["win_coins","win_xp","draw_coins","draw_xp"].includes(key)))return"Las recompensas FREE no son válidas.";
    if("win_coins" in rewards&&!validInteger(rewards.win_coins,0,200))return"Las monedas por victoria FREE deben estar entre 0 y 200.";
    if("win_xp" in rewards&&!validInteger(rewards.win_xp,0,100))return"La XP por victoria FREE debe estar entre 0 y 100.";
    if("draw_coins" in rewards&&!validInteger(rewards.draw_coins,0,50))return"Las monedas por empate FREE deben estar entre 0 y 50.";
    if("draw_xp" in rewards&&!validInteger(rewards.draw_xp,0,25))return"La XP por empate FREE debe estar entre 0 y 25.";
  }
  if("premium_options" in config){
    const options=config.premium_options;
    if(!options||typeof options!=="object"||Array.isArray(options)||Object.keys(options).some(key=>!["cooldown_seconds","daily_limit","win_coins","win_xp","draw_coins","draw_xp"].includes(key)))return"Las opciones PREMIUM no son válidas.";
    if("cooldown_seconds" in options&&!validInteger(options.cooldown_seconds,10,120))return"El cooldown PREMIUM debe estar entre 10 y 120 segundos.";
    if("daily_limit" in options&&!validInteger(options.daily_limit,10,100))return"El límite diario PREMIUM debe estar entre 10 y 100 partidas.";
    if("win_coins" in options&&!validInteger(options.win_coins,0,500))return"Las monedas por victoria PREMIUM deben estar entre 0 y 500.";
    if("win_xp" in options&&!validInteger(options.win_xp,0,200))return"La XP por victoria PREMIUM debe estar entre 0 y 200.";
    if("draw_coins" in options&&!validInteger(options.draw_coins,0,100))return"Las monedas por empate PREMIUM deben estar entre 0 y 100.";
    if("draw_xp" in options&&!validInteger(options.draw_xp,0,50))return"La XP por empate PREMIUM debe estar entre 0 y 50.";
  }
  if(config.enabled===true&&!validSnowflake(config.channel_id))return"Selecciona un canal para los minijuegos.";
  return null;
}
export async function onRequestGet({request,env,params}){
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error)return access.error;
  const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw)return json({config:DEFAULT_CONFIG,updatedAt:null});
  try{const saved=JSON.parse(raw);return json({config:{...DEFAULT_CONFIG,...(saved.config||{}),free_rewards:{...DEFAULT_CONFIG.free_rewards,...(saved.config?.free_rewards||{})},premium_options:{...DEFAULT_CONFIG.premium_options,...(saved.config?.premium_options||{})}},guildId,updatedAt:saved.updatedAt||null});}
  catch{return json({error:"La configuración guardada no es válida."},500);}
}
export async function onRequestPut({request,env,params}){
  const guildId=params.guildId;
  if(!/^\d{17,20}$/.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error)return access.error;
  let body;
  try{body=await request.json();}catch{return json({error:"El cuerpo debe ser JSON válido."},400);}
  const error=validate(body);
  if(error)return json({error},400);
  const key=PREFIX+guildId;
  let current={config:DEFAULT_CONFIG};
  const raw=await controlKv(env, "AUTH_SESSIONS").get(key);
  if(raw){try{current=JSON.parse(raw);}catch{current={config:DEFAULT_CONFIG};}}
  const config={
    ...DEFAULT_CONFIG,...(current.config||{}),...body,
    free_rewards:{...DEFAULT_CONFIG.free_rewards,...(current.config?.free_rewards||{}),...(body.free_rewards||{})},
    premium_options:{...DEFAULT_CONFIG.premium_options,...(current.config?.premium_options||{}),...(body.premium_options||{})}
  };
  const saved={guildId,config,updatedAt:new Date().toISOString()};
  await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(saved));
  return json({success:true,...saved});
}
