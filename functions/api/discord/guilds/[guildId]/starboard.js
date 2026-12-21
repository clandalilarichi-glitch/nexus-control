import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const PREFIX="starboard:config:";
const DEFAULT={enabled:false,channel_id:"",threshold:3,emoji:"⭐",excluded_channel_ids:[],excluded_user_ids:[],allow_self_star:false,include_images:true};
const ADMIN=0x8n,MANAGE=0x20n;
async function authorize(request,env,guildId){
 const session=await getSession(request,env);if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
 const key="starboard:permission:"+session.sessionId+":"+guildId;let guild=null;
 const cached=await controlKv(env,"AUTH_SESSIONS").get(key);if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const list=await discordFetch("/users/@me/guilds",session.accessToken);const found=list.find(item=>item.id===guildId);if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};await controlKv(env,"AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});}
 const permissions=BigInt(guild.permissions||"0");if(!guild.owner&&(permissions&ADMIN)!==ADMIN&&(permissions&MANAGE)!==MANAGE)return {error:json({error:"Necesitas Administrador o Gestionar servidor."},403)};
 return {session,guild};
}
function validate(value){
 if(!value||typeof value!=="object"||Array.isArray(value))return "Configuración no válida.";
 for(const key of Object.keys(value))if(!Object.hasOwn(DEFAULT,key))return "Campo no permitido: "+key;
 if("enabled"in value&&typeof value.enabled!=="boolean")return "enabled debe ser booleano.";
 if("channel_id"in value&&value.channel_id!==""&&!/^[0-9]{17,20}$/.test(value.channel_id))return "Canal no válido.";
 if("threshold"in value&&(!Number.isInteger(value.threshold)||value.threshold<1||value.threshold>25))return "El umbral debe estar entre 1 y 25.";
 if("emoji"in value&&(typeof value.emoji!=="string"||!value.emoji.trim()||value.emoji.length>100))return "Emoji no válido.";
 for(const key of ["excluded_channel_ids","excluded_user_ids"])if(key in value&&(!Array.isArray(value[key])||value[key].length>50||value[key].some(id=>typeof id!=="string"||!/^[0-9]{17,20}$/.test(id))))return "La lista de exclusiones no es válida.";
 for(const key of ["allow_self_star","include_images"])if(key in value&&typeof value[key]!=="boolean")return key+" debe ser booleano.";
 return null;
}
export async function onRequestGet({request,env,params}){
 const id=params.guildId;if(!/^[0-9]{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const auth=await authorize(request,env,id);if(auth.error)return auth.error;
 const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+id);if(!raw)return json({config:DEFAULT,isPremium:false,updatedAt:null});
 try{const saved=JSON.parse(raw);return json({config:{...DEFAULT,...(saved.config||{})},isPremium:false,guildId:id,updatedAt:saved.updatedAt||null})}catch{return json({error:"Configuración guardada no válida."},500)}
}
export async function onRequestPut({request,env,params}){
 const id=params.guildId;if(!/^[0-9]{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const auth=await authorize(request,env,id);if(auth.error)return auth.error;
 let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400)}
 const error=validate(body);if(error)return json({error},400);
 const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+id);let current={config:DEFAULT};if(raw){try{current=JSON.parse(raw)}catch{}}
 const saved={guildId:id,config:{...DEFAULT,...(current.config||{}),...body},updatedAt:new Date().toISOString()};
 await controlKv(env,"AUTH_SESSIONS").put(PREFIX+id,JSON.stringify(saved));
 return json({success:true,...saved,isPremium:false});
}
