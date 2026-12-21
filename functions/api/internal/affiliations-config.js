import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";
const PREFIX="affiliations:config:";
async function equal(a,b){const e=new TextEncoder(),[x,y]=await Promise.all([crypto.subtle.digest("SHA-256",e.encode(a)),crypto.subtle.digest("SHA-256",e.encode(b))]);const p=new Uint8Array(x),q=new Uint8Array(y);let d=0;for(let i=0;i<p.length;i++)d|=p[i]^q[i];return d===0;}
export async function onRequestGet({request,env}){
 try{const secret=env.BOT_STATS_SECRET;if(!secret)return json({error:"Integración no configurada."},503);const h=request.headers.get("Authorization")||"",token=h.startsWith("Bearer ")?h.slice(7):"";if(!token||!(await equal(token,secret)))return json({error:"No autorizado."},401);if(!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS)return json({error:"Almacenamiento no disponible."},503);const records=await readBotGuildRecords(env,PREFIX),configs=records.filter(x=>x?.guildId&&x?.config&&x?.updatedAt);return json({configs,count:configs.length});}
 catch(e){console.error("[CONTROL] Error en affiliations-config:",e?.stack||e);return json({error:"Error interno al consultar Afiliaciones."},500);}
}
