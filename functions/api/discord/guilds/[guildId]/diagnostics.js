import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch,getSession,json } from "../../../../_lib/auth.js";

const PREFIX="diagnostics:config:";
const ADMINISTRATOR=0x8n;
const MANAGE_GUILD=0x20n;
const PERMANENT_PREMIUM_GUILD_IDS=new Set(["1557156491130175500","1580645905869054167","1575161563474694184"]);
const SNOWFLAKE=/^[0-9]{17,20}$/;

async function authorize(request,env,guildId){
  const session=await getSession(request,env);
  if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
  const key="diagnostics:permission:"+session.sessionId+":"+guildId;
  let guild=null;
  const cached=await controlKv(env,"AUTH_SESSIONS").get(key);
  if(cached){try{guild=JSON.parse(cached);}catch{}}
  if(!guild){
    const list=await discordFetch("/users/@me/guilds",session.accessToken);
    const found=list.find(item=>item.id===guildId);
    if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};
    guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};
    await controlKv(env,"AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});
  }
  const permissions=BigInt(guild.permissions||"0");
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD)return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  return {session};
}

async function hasPremium(env,guildId){
  if(PERMANENT_PREMIUM_GUILD_IDS.has(guildId))return true;
  const raw=await controlKv(env,"AUTH_SESSIONS").get("premium:override:"+guildId);
  if(!raw)return false;
  try{return JSON.parse(raw)?.status==="premium_permanent";}catch{return false;}
}

export async function onRequestGet({request,env,params}){
  const guildId=params.guildId;
  if(!SNOWFLAKE.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const auth=await authorize(request,env,guildId);
  if(auth.error)return auth.error;
  const premium=await hasPremium(env,guildId);
  const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+guildId);
  let config={enabled:false},updatedAt=null;
  if(raw){try{const saved=JSON.parse(raw);config={enabled:saved.config?.enabled===true};updatedAt=saved.updatedAt||null;}catch{return json({error:"La configuración guardada no es válida."},500);}}
  return json({guildId,config,updatedAt,isPremium:premium});
}

export async function onRequestPut({request,env,params}){
  const guildId=params.guildId;
  if(!SNOWFLAKE.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const auth=await authorize(request,env,guildId);
  if(auth.error)return auth.error;
  if(!env.BOT_STATS_SECRET)return json({error:"La integración segura con NEXUS BOT no está configurada."},503);
  let body;try{body=await request.json();}catch{return json({error:"JSON no válido."},400);}
  if(!body||typeof body!=="object"||Array.isArray(body)||typeof body.enabled!=="boolean"||Object.keys(body).some(key=>key!=="enabled"))return json({error:"La configuración no es válida."},400);
  const saved={guildId,config:{enabled:body.enabled},updatedAt:new Date().toISOString()};
  await controlKv(env,"AUTH_SESSIONS").put(PREFIX+guildId,JSON.stringify(saved));
  return json({success:true,...saved,isPremium:await hasPremium(env,guildId)});
}
