import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const PREFIX="partners:config:", ADMIN=0x8n, MANAGE=0x20n;
const DEFAULT={enabled:false,request_channel_id:null,ticket_category_id:null,partner_category_id:null,staff_role_ids:[],mention_everyone:true,interval_days:7};
async function authorize(request,env,guildId){
 const session=await getSession(request,env);if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
 const key="partners:permission:"+session.sessionId+":"+guildId;let guild=null;const cached=await controlKv(env, "AUTH_SESSIONS").get(key);if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const list=await discordFetch("/users/@me/guilds",session.accessToken);const found=list.find(x=>x.id===guildId);if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});}
 const p=BigInt(guild.permissions||"0");if(!guild.owner&&(p&ADMIN)!==ADMIN&&(p&MANAGE)!==MANAGE)return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};return {session,guild};
}
function validate(c){
 if(!c||typeof c!=="object"||Array.isArray(c))return "Configuración no válida.";
 const allowed=new Set(Object.keys(DEFAULT));for(const k of Object.keys(c))if(!allowed.has(k))return "Campo no permitido: "+k;
 if("enabled"in c&&typeof c.enabled!=="boolean")return "enabled debe ser booleano.";
 for(const k of ["request_channel_id","ticket_category_id","partner_category_id"])if(k in c&&c[k]!==null&&(typeof c[k]!=="string"||!/^\d{17,20}$/.test(c[k])))return "Hay un ID de canal o categoría no válido.";
 if("staff_role_ids"in c&&(!Array.isArray(c.staff_role_ids)||c.staff_role_ids.length>30||c.staff_role_ids.some(x=>typeof x!=="string"||!/^\d{17,20}$/.test(x))))return "Los roles del equipo no son válidos.";
 if("mention_everyone"in c&&typeof c.mention_everyone!=="boolean")return "mention_everyone debe ser booleano.";
 if("interval_days"in c&&(!Number.isInteger(c.interval_days)||c.interval_days<1||c.interval_days>30))return "El intervalo debe estar entre 1 y 30 días.";
 return null;
}
export async function onRequestGet({request,env,params}){
 const id=params.guildId;if(!/^\d{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const a=await authorize(request,env,id);if(a.error)return a.error;const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+id);
 if(!raw)return json({config:DEFAULT,updatedAt:null});try{return json(JSON.parse(raw))}catch{return json({error:"Configuración guardada no válida."},500);}
}
export async function onRequestPut({request,env,params}){
 const id=params.guildId;if(!/^\d{17,20}$/.test(id||""))return json({error:"ID de servidor no válido."},400);
 const a=await authorize(request,env,id);if(a.error)return a.error;let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400);}
 const error=validate(body);if(error)return json({error},400);
 let current={config:DEFAULT};const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+id);if(raw){try{current=JSON.parse(raw)}catch{}}
 const saved={guildId:id,config:{...DEFAULT,...(current.config||{}),...body},updatedAt:new Date().toISOString()};
 await controlKv(env, "AUTH_SESSIONS").put(PREFIX+id,JSON.stringify(saved));return json({success:true,...saved});
}
