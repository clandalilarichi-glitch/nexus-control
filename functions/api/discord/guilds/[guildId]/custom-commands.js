import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX="custom-commands:config:";
const ADMINISTRATOR=0x8n;
const MANAGE_GUILD=0x20n;
const PERMANENT_PREMIUM_GUILD_IDS=new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);
const DEFAULT_CONFIG={enabled:false,commands:[]};
const SNOWFLAKE=/^[0-9]{17,20}$/;

async function authorize(request,env,guildId){
  const session=await getSession(request,env);
  if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
  const key="custom-commands:permission:"+session.sessionId+":"+guildId;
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
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD){
    return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  }
  return {session};
}

async function hasPremium(env,guildId){
  if(PERMANENT_PREMIUM_GUILD_IDS.has(guildId))return true;
  const raw=await controlKv(env,"AUTH_SESSIONS").get("premium:override:"+guildId);
  if(!raw)return false;
  try{return JSON.parse(raw)?.status==="premium_permanent";}catch{return false;}
}

function validText(value,min,max){return typeof value==="string"&&value.trim().length>=min&&value.length<=max;}

function normalize(body,premium){
  if(!body||typeof body!=="object"||Array.isArray(body))return {error:"Configuración no válida."};
  if(Object.keys(body).some(key=>!["enabled","commands"].includes(key)))return {error:"La configuración contiene campos no permitidos."};
  if(typeof body.enabled!=="boolean"||!Array.isArray(body.commands))return {error:"Indica el estado y la lista de comandos."};
  if(body.commands.length>(premium?25:5))return {error:premium?"PREMIUM permite hasta 25 comandos.":"FREE permite hasta 5 comandos."};
  const keys=new Set(),names=new Set();
  const commands=[];
  for(const item of body.commands){
    if(!item||typeof item!=="object"||Array.isArray(item))return {error:"Hay un comando con formato incorrecto."};
    if(!/^[a-zA-Z0-9_-]{6,40}$/.test(item.key||"")||keys.has(item.key))return {error:"La clave de un comando no es válida o está duplicada."};
    keys.add(item.key);
    if(typeof item.name!=="string"||! /^[a-z0-9_-]{2,32}$/.test(item.name)||names.has(item.name))return {error:"El nombre debe tener entre 2 y 32 caracteres: letras minúsculas, números, guion o guion bajo."};
    names.add(item.name);
    if(!validText(item.description,1,100))return {error:"Cada comando necesita una descripción de hasta 100 caracteres."};
    if(typeof item.enabled!=="boolean")return {error:"El estado de cada comando debe ser válido."};
    if(!validText(item.embed_title,1,256)||!validText(item.embed_description,1,4000))return {error:"Cada comando necesita un título y una respuesta para el embed."};
    if(!Array.isArray(item.allowed_role_ids)||item.allowed_role_ids.length>10||item.allowed_role_ids.some(id=>!SNOWFLAKE.test(id)))return {error:"Los roles permitidos no son válidos."};
    const cooldown=Number(item.cooldown_seconds??30);
    if(!Number.isInteger(cooldown)||(premium?(cooldown<0||cooldown>86400):cooldown!==30))return {error:premium?"El enfriamiento debe estar entre 0 y 86400 segundos.":"FREE utiliza un enfriamiento fijo de 30 segundos."};
    commands.push({
      key:item.key,name:item.name,description:item.description.trim(),enabled:item.enabled,
      embed_title:item.embed_title.trim(),embed_description:item.embed_description.trim(),
      allowed_role_ids:[...new Set(item.allowed_role_ids)],
      cooldown_seconds:premium?cooldown:30
    });
  }
  return {config:{enabled:body.enabled,commands}};
}

export async function onRequestGet({request,env,params}){
  const guildId=params.guildId;
  if(!SNOWFLAKE.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const auth=await authorize(request,env,guildId);
  if(auth.error)return auth.error;
  const premium=await hasPremium(env,guildId);
  const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw)return json({guildId,config:DEFAULT_CONFIG,updatedAt:null,isPremium:premium,limits:{commands:premium?25:5,cooldownSeconds:premium?"0–86400":"30"}});
  try{
    const saved=JSON.parse(raw);
    const stored=saved.config||DEFAULT_CONFIG;
    const commands=(Array.isArray(stored.commands)?stored.commands:[]).slice(0,premium?25:5).map(item=>({...item,cooldown_seconds:premium?item.cooldown_seconds:30}));
    const config={enabled:stored.enabled===true,commands};
    return json({guildId,config,updatedAt:saved.updatedAt||null,isPremium:premium,limits:{commands:premium?25:5,cooldownSeconds:premium?"0–86400":"30"}});
  }catch{return json({error:"La configuración guardada no es válida."},500);}
}

export async function onRequestPut({request,env,params}){
  const guildId=params.guildId;
  if(!SNOWFLAKE.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const auth=await authorize(request,env,guildId);
  if(auth.error)return auth.error;
  if(!env.BOT_STATS_SECRET)return json({error:"La integración segura con NEXUS BOT no está configurada."},503);
  const premium=await hasPremium(env,guildId);
  let body;try{body=await request.json();}catch{return json({error:"JSON no válido."},400);}
  const normalized=normalize(body,premium);
  if(normalized.error)return json({error:normalized.error},400);
  const saved={guildId,config:normalized.config,updatedAt:new Date().toISOString()};
  await controlKv(env,"AUTH_SESSIONS").put(PREFIX+guildId,JSON.stringify(saved));
  return json({success:true,...saved,isPremium:premium,limits:{commands:premium?25:5,cooldownSeconds:premium?"0–86400":"30"}});
}
