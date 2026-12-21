import { json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREFIX="custom-commands:config:";
const PERMANENT_PREMIUM_GUILD_IDS=new Set(["1557156491130175500","1580645905869054167","1575161563474694184"]);

async function hasPremium(env,guildId){
  if(PERMANENT_PREMIUM_GUILD_IDS.has(guildId))return true;
  const raw=await controlKv(env,"AUTH_SESSIONS").get("premium:override:"+guildId);
  if(!raw)return false;
  try{return JSON.parse(raw)?.status==="premium_permanent";}catch{return false;}
}

async function safeEqual(left,right){
  const encoder=new TextEncoder();
  const [a,b]=await Promise.all([
    crypto.subtle.digest("SHA-256",encoder.encode(left)),
    crypto.subtle.digest("SHA-256",encoder.encode(right))
  ]);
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
      if(!record?.guildId||!record?.config||!Array.isArray(record.config.commands)||!record?.updatedAt)continue;
      const premium=await hasPremium(env,record.guildId);
      const commands=record.config.commands.slice(0,premium?25:5).map(item=>({...item,cooldown_seconds:premium?item.cooldown_seconds:30}));
      configs.push({...record,config:{enabled:record.config.enabled===true,commands}});
    }
    return json({configs,count:configs.length,updatedAt:new Date().toISOString()});
  }catch(error){
    console.error("[CONTROL] Error en custom-commands-config:",error?.stack||error);
    return json({error:"Error interno al consultar Comandos personalizados."},500);
  }
}
