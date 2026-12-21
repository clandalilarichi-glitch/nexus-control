import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch,getSession,json } from "../../../../_lib/auth.js";
const PREFIX="tournaments:config:",ADMIN=0x8n,MANAGE=0x20n;
const DEFAULT={
 enabled:false,registration_channel_id:null,announcement_channel_id:null,staff_role_ids:[],
 premium_options:{round_robin:false,expanded_capacity:false}
};
async function authorize(request,env,guildId){
 const session=await getSession(request,env);if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
 const key="tournaments:permission:"+session.sessionId+":"+guildId;let guild=null;const cached=await controlKv(env, "AUTH_SESSIONS").get(key);
 if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const list=await discordFetch("/users/@me/guilds",session.accessToken);const found=list.find(x=>x.id===guildId);if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});}
 const p=BigInt(guild.permissions||"0");if(!guild.owner&&(p&ADMIN)!==ADMIN&&(p&MANAGE)!==MANAGE)return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
 return {session,guild};
}
function validate(c){
 if(!c||typeof c!=="object"||Array.isArray(c))return "Configuración no válida.";
 const allowed=new Set(Object.keys(DEFAULT));for(const k of Object.keys(c))if(!allowed.has(k))return "Campo no permitido: "+k;
 if("enabled"in c&&typeof c.enabled!=="boolean")return "enabled debe ser booleano.";
 for(const k of ["registration_channel_id","announcement_channel_id"])if(k in c&&c[k]!==null&&(typeof c[k]!=="string"||!/^[0-9]{17,20}$/.test(c[k])))return "Hay un ID de canal no válido.";
 if("staff_role_ids"in c&&(!Array.isArray(c.staff_role_ids)||c.staff_role_ids.length>30||c.staff_role_ids.some(x=>typeof x!=="string"||!/^[0-9]{17,20}$/.test(x))))return "Los roles autorizados no son válidos.";
 if("premium_options"in c&&(!c.premium_options||typeof c.premium_options!=="object"||Array.isArray(c.premium_options)||Object.keys(c.premium_options).some(k=>!Object.hasOwn(DEFAULT.premium_options,k)||typeof c.premium_options[k]!=="boolean")))return "Las opciones PREMIUM no son válidas.";
 return null;
}
export async function onRequestGet({request,env,params}){
 const id=params.guildId;if(!/^[0-9]{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const a=await authorize(request,env,id);if(a.error)return a.error;const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+id);
 if(!raw)return json({config:DEFAULT,updatedAt:null});try{return json(JSON.parse(raw))}catch{return json({error:"Configuración guardada no válida."},500);}
}
export async function onRequestPut({request,env,params}){
 const id=params.guildId;if(!/^[0-9]{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const a=await authorize(request,env,id);if(a.error)return a.error;let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400);}
 const error=validate(body);if(error)return json({error},400);
 let current={config:DEFAULT};const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+id);if(raw){try{current=JSON.parse(raw)}catch{}}
 const saved={guildId:id,config:{...DEFAULT,...(current.config||{}),...body,premium_options:{...DEFAULT.premium_options,...(current.config?.premium_options||{}),...(body.premium_options||{})}},updatedAt:new Date().toISOString()};
 await controlKv(env, "AUTH_SESSIONS").put(PREFIX+id,JSON.stringify(saved));return json({success:true,...saved});
}
