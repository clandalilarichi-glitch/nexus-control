import { json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREFIX="external-notifications:config:";
const PERMANENT_PREMIUM_GUILD_IDS=new Set(["1557156491130175500","1580645905869054167","1575161563474694184"]);
const DEFAULT_TITLE="Nuevo contenido de {creator}";
const DEFAULT_DESCRIPTION="**{creator}** ha publicado contenido nuevo: {title}\\n{url}";

async function hasPremium(env,guildId){
  if(PERMANENT_PREMIUM_GUILD_IDS.has(guildId))return true;
  const raw=await controlKv(env,"AUTH_SESSIONS").get("premium:override:"+guildId);
  if(!raw)return false;
  try{return JSON.parse(raw)?.status==="premium_permanent";}catch{return false;}
}

async function safeEqual(left,right){
  const encoder=new TextEncoder();
  const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",encoder.encode(left)),crypto.subtle.digest("SHA-256",encoder.encode(right))]);
  const x=new Uint8Array(a),y=new Uint8Array(b);let difference=0;
  for(let i=0;i<x.length;i+=1)difference|=x[i]^y[i];
  return difference===0;
}

export async function onRequestGet({request,env}){
  try{
    const secret=env.BOT_STATS_SECRET;
    if(!secret)return json({error:"La integración del bot no está configurada."},503);
    const authorization=request.headers.get("Authorization")||"";
    const supplied=authorization.startsWith("Bearer ")?authorization.slice(7):"";
    if(!supplied||!(await safeEqual(supplied,secret)))return json({error:"No autorizado."},401);
    if(!env.NEON_DATABASE_URL&&!env.AUTH_SESSIONS)return json({error:"Almacenamiento no disponible."},503);
    const records=await readBotGuildRecords(env,PREFIX);
    const configs=[];
    for(const record of records){
      if(!record?.guildId||!record?.config||!Array.isArray(record.config.sources)||!record?.updatedAt)continue;
      const premium=await hasPremium(env,record.guildId);
      const sources=premium?record.config.sources:record.config.sources.filter(item=>item.platform==="youtube").slice(0,1).map(item=>({...item,role_id:null,message_title:DEFAULT_TITLE,message_description:DEFAULT_DESCRIPTION}));
      configs.push({...record,config:{enabled:record.config.enabled===true,sources}});
    }
    return json({configs,count:configs.length,updatedAt:new Date().toISOString()});
  }catch(error){
    console.error("[CONTROL] Error en external-notifications-config:",error?.stack||error);
    return json({error:"Error interno al consultar Notificaciones externas."},500);
  }
}
