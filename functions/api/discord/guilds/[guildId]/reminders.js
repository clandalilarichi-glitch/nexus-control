import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const PREFIX="reminders:config:";
const ADMIN=0x8n,MANAGE=0x20n;
const DEFAULT={enabled:false,announcement_channel_id:null,staff_role_ids:[],free_user_limit:10,premium_user_limit:50};
async function authorize(request,env,guildId){
 const session=await getSession(request,env); if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
 const key="reminders:permission:"+session.sessionId+":"+guildId; let guild=null;
 const cached=await controlKv(env,"AUTH_SESSIONS").get(key); if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const list=await discordFetch("/users/@me/guilds",session.accessToken);const found=list.find(item=>item.id===guildId);if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};await controlKv(env,"AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});}
 const permissions=BigInt(guild.permissions||"0");if(!guild.owner&&(permissions&ADMIN)!==ADMIN&&(permissions&MANAGE)!==MANAGE)return {error:json({error:"Necesitas Administrador o Gestionar servidor."},403)};
 return {session,guild};
}
function validate(config){
 if(!config||typeof config!=="object"||Array.isArray(config))return "Configuración no válida.";
 const allowed=new Set(Object.keys(DEFAULT));for(const key of Object.keys(config))if(!allowed.has(key))return "Campo no permitido: "+key;
 if("enabled"in config&&typeof config.enabled!=="boolean")return "enabled debe ser booleano.";
 if("announcement_channel_id"in config&&config.announcement_channel_id!==null&&(typeof config.announcement_channel_id!=="string"||!/^\\d{17,20}$/.test(config.announcement_channel_id)))return "El canal no es válido.";
 if("staff_role_ids"in config&&(!Array.isArray(config.staff_role_ids)||config.staff_role_ids.length>30||config.staff_role_ids.some(id=>typeof id!=="string"||!/^\\d{17,20}$/.test(id))))return "Los roles no son válidos.";
 if("free_user_limit"in config&&(!Number.isInteger(config.free_user_limit)||config.free_user_limit<1||config.free_user_limit>10))return "El límite FREE debe estar entre 1 y 10.";
 if("premium_user_limit"in config&&(!Number.isInteger(config.premium_user_limit)||config.premium_user_limit<10||config.premium_user_limit>100))return "El límite PREMIUM debe estar entre 10 y 100.";
 return null;
}
export async function onRequestGet({request,env,params}){
 const id=params.guildId;if(!/^\\d{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const auth=await authorize(request,env,id);if(auth.error)return auth.error;
 const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+id);if(!raw)return json({config:DEFAULT,updatedAt:null});
 try{const saved=JSON.parse(raw);return json({config:{...DEFAULT,...(saved.config||{})},guildId:id,updatedAt:saved.updatedAt||null})}catch{return json({error:"Configuración guardada no válida."},500)}
}
export async function onRequestPut({request,env,params}){
 const id=params.guildId;if(!/^\\d{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const auth=await authorize(request,env,id);if(auth.error)return auth.error;
 let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400)}
 const error=validate(body);if(error)return json({error},400);
 const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+id);let current={config:DEFAULT};
 if(raw){try{current=JSON.parse(raw)}catch{}}
 const saved={guildId:id,config:{...DEFAULT,...(current.config||{}),...body},updatedAt:new Date().toISOString()};
 await controlKv(env,"AUTH_SESSIONS").put(PREFIX+id,JSON.stringify(saved));
 return json({success:true,...saved});
}
