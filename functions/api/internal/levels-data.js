import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
const INDEX = "levels:data:pending:index";
async function authorized(request, env) {
  const expected=env.BOT_STATS_SECRET||"", supplied=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!expected||!supplied)return false;
  const e=new TextEncoder(),[a,b]=await Promise.all([crypto.subtle.digest("SHA-256",e.encode(expected)),crypto.subtle.digest("SHA-256",e.encode(supplied))]);
  const x=new Uint8Array(a),y=new Uint8Array(b);let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;
}
async function index(env){try{const v=JSON.parse(await controlKv(env, "AUTH_SESSIONS").get(INDEX)||"[]");return Array.isArray(v)?[...new Set(v.filter(k=>typeof k==="string"&&k.startsWith("levels:data:")&&k!==INDEX))]:[]}catch{return[]}}
async function save(env,keys){const v=[...new Set(keys)].slice(-500);if(v.length)await controlKv(env, "AUTH_SESSIONS").put(INDEX,JSON.stringify(v),{expirationTtl:600});else await controlKv(env, "AUTH_SESSIONS").put(INDEX,"[]",{expirationTtl:600})}
export async function onRequestGet({request,env}){
 if(!(await authorized(request,env)))return json({error:"No autorizado."},401);
 const keys=await index(env),requests=[],kv=controlKv(env, "AUTH_SESSIONS");
 const stale=[];
 // Read a bounded batch concurrently instead of awaiting up to 500 Neon/KV
 // round trips sequentially. The bot polls this endpoint every five seconds.
 for(let offset=0;offset<keys.length&&requests.length<50;offset+=25){
   const batch=keys.slice(offset,offset+25);
   const values=await Promise.all(batch.map(async key=>({key,raw:await kv.get(key).catch(()=>null)})));
   for(const {key,raw} of values){
     if(!raw){stale.push(key);continue;}
     try{const item=JSON.parse(raw);if(item.status==="pending")requests.push(item);else stale.push(key)}catch{stale.push(key)}
   }
 }
 if(stale.length){
   const staleSet=new Set(stale);
   await save(env,keys.filter(key=>!staleSet.has(key))).catch(()=>{});
 }
 requests.sort((a,b)=>String(a.createdAt).localeCompare(String(b.createdAt)));
 return json({requests:requests.slice(0,50)});
}
export async function onRequestPost({request,env}){
 if(!(await authorized(request,env)))return json({error:"No autorizado."},401);
 let body;try{body=await request.json()}catch{return json({error:"JSON no válido."},400)}
 if(!/^[a-f0-9-]{36}$/i.test(body?.requestId||"")||typeof body?.guildId!=="string"||!/^\d{17,20}$/.test(body.guildId))return json({error:"Respuesta no válida."},400);
 const key=`levels:data:${body.guildId}:${body.requestId}`,raw=await controlKv(env, "AUTH_SESSIONS").get(key);if(!raw)return json({error:"Solicitud no encontrada."},404);
 const record=JSON.parse(raw);if(record.status!=="pending")return json({success:true,duplicate:true});
 await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify({...record,status:body.error?"failed":"completed",result:body.error?null:body.result,error:typeof body.error==="string"?body.error.slice(0,250):null,processedAt:new Date().toISOString()}),{expirationTtl:300});
 await save(env,(await index(env)).filter(k=>k!==key));return json({success:true});
}