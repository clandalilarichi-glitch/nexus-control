import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";
const PREFIX="temporary-voice:config:";
async function safeEqual(left,right){const e=new TextEncoder();const[a,b]=await Promise.all([crypto.subtle.digest("SHA-256",e.encode(left)),crypto.subtle.digest("SHA-256",e.encode(right))]);const x=new Uint8Array(a),y=new Uint8Array(b);let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;}
export async function onRequestGet({request,env}){
 try{const secret=env.BOT_STATS_SECRET;if(!secret)return json({error:"Integración del bot no configurada."},503);const h=request.headers.get("Authorization")||"",token=h.startsWith("Bearer ")?h.slice(7):"";if(!token||!(await safeEqual(token,secret)))return json({error:"No autorizado."},401);const records=await readBotGuildRecords(env,PREFIX);const configs=records.filter(x=>x?.guildId&&x?.config&&x?.updatedAt);return json({configs,count:configs.length,updatedAt:new Date().toISOString()});}
 catch(error){console.error("[NEXUS CONTROL] Error en temporary-voice-config:",error?.stack||error?.message||error);return json({error:"No se pudo consultar la configuración de salas temporales."},500);}
}
