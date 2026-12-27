import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const PREFIX="affiliations:config:", ADMIN=0x8n, MANAGE=0x20n;
const DEFAULT={
 enabled:false,request_channel_id:null,review_channel_id:null,announcement_channel_id:null,
 staff_role_ids:["1569131326018293845"],premium_options:{automations:false,advanced_filters:false,expanded_stats:false},
 embed_config:{title:"🤝 Solicitud de afiliación",description:"¿Quieres afiliar tu comunidad con nosotros? Completa la solicitud y nuestro equipo la revisará.",color:"#397de8",image_url:"",thumbnail_url:"",footer:"NEXUS BOT · AFILIACIONES"}
};
async function authorize(request,env,guildId){
 const session=await getSession(request,env);if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
 const key="affiliations:permission:"+session.sessionId+":"+guildId;let guild=null;const cached=await controlKv(env, "AUTH_SESSIONS").get(key);
 if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const list=await discordFetch("/users/@me/guilds",session.accessToken);const found=list.find(x=>x.id===guildId);if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});}
 const p=BigInt(guild.permissions||"0");if(!guild.owner&&(p&ADMIN)!==ADMIN&&(p&MANAGE)!==MANAGE)return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
 return {session,guild};
}
function validate(c){
 if(!c||typeof c!=="object"||Array.isArray(c))return "Configuración no válida.";
 const allowed=new Set(Object.keys(DEFAULT));for(const k of Object.keys(c))if(!allowed.has(k))return "Campo no permitido: "+k;
 if("enabled"in c&&typeof c.enabled!=="boolean")return "enabled debe ser booleano.";
 for(const k of ["request_channel_id","review_channel_id","announcement_channel_id"])if(k in c&&c[k]!==null&&(typeof c[k]!=="string"||!/^[0-9]{17,20}$/.test(c[k])))return "Hay un ID de canal no válido.";
 if("staff_role_ids"in c&&(!Array.isArray(c.staff_role_ids)||c.staff_role_ids.length<1||c.staff_role_ids.length>30||c.staff_role_ids.some(x=>typeof x!=="string"||!/^[0-9]{17,20}$/.test(x))||new Set(c.staff_role_ids).size!==c.staff_role_ids.length))return "Los roles del equipo no son válidos.";
 if("premium_options"in c&&(!c.premium_options||typeof c.premium_options!=="object"||Array.isArray(c.premium_options)||["automations","advanced_filters","expanded_stats"].some(k=>k in c.premium_options&&typeof c.premium_options[k]!=="boolean")))return "Las opciones PREMIUM no son válidas.";
 if("embed_config"in c){const e=c.embed_config;if(!e||typeof e!=="object"||Array.isArray(e))return "Embed no válido.";for(const k of ["title","description","color","image_url","thumbnail_url","footer"])if(k in e&&typeof e[k]!=="string")return "Campo del embed no válido: "+k;if((e.title||"").length>256||(e.description||"").length>4000||(e.footer||"").length>200)return "El texto del embed supera el límite permitido.";if(e.color&&!/^#[0-9a-f]{6}$/i.test(e.color))return "El color debe tener formato hexadecimal, por ejemplo #397de8.";for(const k of ["image_url","thumbnail_url"])if(e[k]&&!/^https:\/\//i.test(e[k]))return "Las imágenes deben usar una URL HTTPS.";}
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
 const saved={guildId:id,config:{...DEFAULT,...(current.config||{}),...body,embed_config:{...DEFAULT.embed_config,...(current.config?.embed_config||{}),...(body.embed_config||{})}},updatedAt:new Date().toISOString()};
 await controlKv(env, "AUTH_SESSIONS").put(PREFIX+id,JSON.stringify(saved));return json({success:true,...saved});
}
