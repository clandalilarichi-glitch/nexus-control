import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const ADMINISTRATOR=0x8n,MANAGE_GUILD=0x20n,INDEX="levels:data:pending:index";
async function addIndex(env,key){let keys=[];try{const v=JSON.parse(await controlKv(env, "AUTH_SESSIONS").get(INDEX)||"[]");if(Array.isArray(v))keys=v}catch{}if(!keys.includes(key))keys.push(key);await controlKv(env, "AUTH_SESSIONS").put(INDEX,JSON.stringify(keys.slice(-500)),{expirationTtl:600})}
async function authorize(request,env,guildId){
 const session=await getSession(request,env);if(!session)return{error:json({error:"Inicia sesión con Discord."},401)};
 const key=`levels:permission:${session.sessionId}:${guildId}`;let guild=null;const cached=await controlKv(env, "AUTH_SESSIONS").get(key);if(cached){try{guild=JSON.parse(cached)}catch{}}
 if(!guild){const guilds=await discordFetch("/users/@me/guilds",session.accessToken),found=guilds.find(item=>item.id===guildId);if(!found)return{error:json({error:"No tienes acceso a este servidor."},403)};guild={id:found.id,owner:Boolean(found.owner),permissions:found.permissions||"0"};await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120})}
 const p=BigInt(guild.permissions||"0");if(!guild.owner&&(p&ADMINISTRATOR)!==ADMINISTRATOR&&(p&MANAGE_GUILD)!==MANAGE_GUILD)return{error:json({error:"Necesitas permisos para gestionar el servidor."},403)};return{session}
}
export async function onRequestPost({request,env,params}){
 const guildId=params.guildId;if(!/^\d{17,20}$/.test(guildId||""))return json({error:"ID de servidor no válido."},400);
 const access=await authorize(request,env,guildId);if(access.error)return access.error;let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400)}
 const kind=body?.kind;if(!["members","member","history"].includes(kind))return json({error:"Consulta no válida."},400);
 const query=typeof body.query==="string"?body.query.trim().slice(0,80):"",userId=typeof body.userId==="string"?body.userId:"";
 if(kind==="members"&&query.length<2)return json({error:"Escribe al menos 2 caracteres."},400);
 if((kind==="member"||kind==="history")&&!/^\d{17,20}$/.test(userId))return json({error:"Selecciona un miembro válido."},400);
 const requestId=crypto.randomUUID(),key=`levels:data:${guildId}:${requestId}`,record={requestId,guildId,kind,query,userId,status:"pending",createdAt:new Date().toISOString()};
 await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(record),{expirationTtl:300});await addIndex(env,key);return json({requestId,status:"pending"},202)
}
export async function onRequestGet({request,env,params}){
 const guildId=params.guildId;if(!/^\d{17,20}$/.test(guildId||""))return json({error:"ID de servidor no válido."},400);
 const access=await authorize(request,env,guildId);if(access.error)return access.error;
 const id=new URL(request.url).searchParams.get("requestId")||"";if(!/^[a-f0-9-]{36}$/i.test(id))return json({error:"Solicitud no válida."},400);
 const raw=await controlKv(env, "AUTH_SESSIONS").get(`levels:data:${guildId}:${id}`);if(!raw)return json({error:"La consulta ha caducado."},404);
 const record=JSON.parse(raw);return json({status:record.status,result:record.result||null,error:record.error||null})
}