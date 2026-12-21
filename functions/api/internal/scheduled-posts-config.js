import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";
const PREFIX="scheduled-posts:config:";
async function safeEqual(left,right){
 const encoder=new TextEncoder();const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",encoder.encode(left)),crypto.subtle.digest("SHA-256",encoder.encode(right))]);
 const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];return diff===0;
}
export async function onRequestGet({request,env}){
 try{
  const secret=env.BOT_STATS_SECRET;if(!secret)return json({error:"Integración del bot no configurada."},503);
  const authorization=request.headers.get("Authorization")||"",supplied=authorization.startsWith("Bearer ")?authorization.slice(7):"";
  if(!supplied||!(await safeEqual(supplied,secret)))return json({error:"No autorizado."},401);
  const records=await readBotGuildRecords(env,PREFIX),configs=records.filter(v=>v?.guildId&&v?.config&&v?.updatedAt);
  return json({configs,count:configs.length,updatedAt:new Date().toISOString()});
 }catch(error){console.error("[NEXUS CONTROL] Error en scheduled-posts-config:",error?.stack||error?.message||error);return json({error:"No se pudo consultar la configuración de Publicaciones programadas."},500)}
}
