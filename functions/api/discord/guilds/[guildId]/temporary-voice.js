import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch,getSession,json } from "../../../../_lib/auth.js";
const PREFIX="temporary-voice:config:";
const DEFAULT={enabled:false,lobby_channel_id:"",category_id:"",staff_role_ids:[]};
const ADMIN=0x8n,MANAGE=0x20n;
async function authorize(request,env,guildId){
 const session=await getSession(request,env);if(!session)return{error:json({error:"Inicia sesión con Discord."},401)};
 const key="tempvoice:permission:"+session.sessionId+":"+guildId;let guild=null;
 const cached=await controlKv(env,"AUTH_SESSIONS").get(key);if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const list=await discordFetch("/users/@me/guilds",session.accessToken);const found=list.find(item=>item.id===guildId);if(!found)return{error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};await controlKv(env,"AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});}
 const p=BigInt(guild.permissions||"0");if(!guild.owner&&(p&ADMIN)!==ADMIN&&(p&MANAGE)!==MANAGE)return{error:json({error:"Necesitas Administrador o Gestionar servidor."},403)};
 return{session,guild};
}
function validate(v){
 if(!v||typeof v!=="object"||Array.isArray(v))return"Configuración no válida.";
 for(const k of Object.keys(v))if(!Object.hasOwn(DEFAULT,k))return"Campo no permitido: "+k;
 if("enabled"in v&&typeof v.enabled!=="boolean")return"enabled debe ser booleano.";
 for(const k of ["lobby_channel_id","category_id"])if(k in v&&v[k]!==""&&!/^\d{17,20}$/.test(v[k]))return"Canal o categoría no válidos.";
 if("staff_role_ids"in v&&(!Array.isArray(v.staff_role_ids)||v.staff_role_ids.length>30||v.staff_role_ids.some(id=>typeof id!=="string"||!/^[0-9]{17,20}$/.test(id))))return"Los roles no son válidos.";
 return null;
}
export async function onRequestGet({request,env,params}){
 const id=params.guildId;if(!/^\d{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const auth=await authorize(request,env,id);if(auth.error)return auth.error;
 const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+id);if(!raw)return json({config:DEFAULT,updatedAt:null});
 try{const saved=JSON.parse(raw);return json({config:{...DEFAULT,...(saved.config||{})},guildId:id,updatedAt:saved.updatedAt||null})}catch{return json({error:"Configuración guardada no válida."},500)}
}
export async function onRequestPut({request,env,params}){
 const id=params.guildId;if(!/^\d{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const auth=await authorize(request,env,id);if(auth.error)return auth.error;
 let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400)}
 const error=validate(body);if(error)return json({error},400);
 const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+id);let current={config:DEFAULT};if(raw){try{current=JSON.parse(raw)}catch{}}
 const saved={guildId:id,config:{...DEFAULT,...(current.config||{}),...body},updatedAt:new Date().toISOString()};
 await controlKv(env,"AUTH_SESSIONS").put(PREFIX+id,JSON.stringify(saved));
 return json({success:true,...saved});
}
