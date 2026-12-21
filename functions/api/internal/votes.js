import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";

const PREFIX = "votes:event:";
const INDEX_KEY = "votes:pending:index";
const INDEX_TTL_SECONDS = 60 * 60 * 24 * 30;

async function addToIndex(kv, eventId) {
  let ids = [];
  try {
    const current = await kv.get(INDEX_KEY);
    if (current) {
      const parsed = JSON.parse(current);
      if (Array.isArray(parsed)) ids = parsed.filter(id => typeof id === "string");
    }
  } catch {}
  if (!ids.includes(eventId)) ids.push(eventId);
  await kv.put(INDEX_KEY, JSON.stringify(ids.slice(-500)), { expirationTtl: INDEX_TTL_SECONDS });
}

async function removeFromIndex(kv, eventId) {
  let ids = [];
  try {
    const current = await kv.get(INDEX_KEY);
    if (current) {
      const parsed = JSON.parse(current);
      if (Array.isArray(parsed)) ids = parsed.filter(id => typeof id === "string");
    }
  } catch {}
  const next = ids.filter(id => id !== eventId);
  if (next.length) await kv.put(INDEX_KEY, JSON.stringify(next), { expirationTtl: INDEX_TTL_SECONDS });
  else await kv.delete(INDEX_KEY);
}

async function safeEqual(left,right) {
  const encoder = new TextEncoder();
  const [a,b] = await Promise.all([
    crypto.subtle.digest("SHA-256",encoder.encode(left)),
    crypto.subtle.digest("SHA-256",encoder.encode(right))
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let difference = 0;
  for(let i=0;i<x.length;i++) difference |= x[i]^y[i];
  return difference === 0;
}

async function authorize(request,env) {
  const secret = env.BOT_STATS_SECRET || "";
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  return Boolean(secret && supplied && await safeEqual(supplied,secret));
}

export async function onRequestGet({ request,env }) {
  try {
    if (!(await authorize(request,env))) return json({error:"No autorizado."},401);
    if (!env.NEON_DATABASE_URL && !env.TOPGG_VOTES) return json({error:"El almacenamiento de votos no está configurado."},503);
    const rawIndex = await controlKv(env, "TOPGG_VOTES").get(INDEX_KEY);
    let ids = [];
    if (rawIndex) {
      try {
        const parsed = JSON.parse(rawIndex);
        if (Array.isArray(parsed)) ids = parsed.filter(id => typeof id === "string" && /^[a-zA-Z0-9:_-]{8,128}$/.test(id));
      } catch {}
    }
    const records = await Promise.all(ids.slice(0, 50).map(async eventId => {
      const raw = await controlKv(env, "TOPGG_VOTES").get(PREFIX + eventId);
      if (!raw) return null;
      try {
        const event = JSON.parse(raw);
        return event.status === "pending" ? event : null;
      } catch { return null; }
    }));
    const events = records.filter(Boolean);
    events.sort((a,b)=>String(a.receivedAt).localeCompare(String(b.receivedAt)));
    return json({events,count:events.length});
  } catch(error) {
    console.error("[NEXUS CONTROL] Error leyendo cola de votos:",error?.stack || error?.message || error);
    return json({error:"No se pudo consultar la cola de votos."},500);
  }
}

export async function onRequestPost({ request,env }) {
  try {
    if (!(await authorize(request,env))) return json({error:"No autorizado."},401);
    if (!env.NEON_DATABASE_URL && !env.TOPGG_VOTES) return json({error:"El almacenamiento de votos no está configurado."},503);
    let body;
    try { body = await request.json(); } catch { return json({error:"JSON no válido."},400); }
    const eventId = String(body?.eventId || "");
    if(!/^[a-zA-Z0-9:_-]{8,128}$/.test(eventId)) return json({error:"Identificador de voto no válido."},400);
    const key = PREFIX+eventId;
    const raw = await controlKv(env, "TOPGG_VOTES").get(key);
    if(!raw) return json({error:"El evento no existe."},404);
    let event;
    try { event = JSON.parse(raw); } catch { return json({error:"El evento almacenado no es válido."},500); }
    if(body.result === "completed") {
      event.status = "completed";
      event.processedAt = new Date().toISOString();
      event.result = body.details || null;
      event.lastError = null;
    } else {
      event.attempts = Number(event.attempts || 0)+1;
      event.lastError = String(body.error || "Error al procesar el voto.").slice(0,300);
      event.status = event.attempts >= 5 ? "failed" : "pending";
      event.updatedAt = new Date().toISOString();
    }
    await controlKv(env, "TOPGG_VOTES").put(key,JSON.stringify(event),{expirationTtl:INDEX_TTL_SECONDS});
    if (event.status === "pending") await addToIndex(controlKv(env, "TOPGG_VOTES"),eventId);
    else await removeFromIndex(controlKv(env, "TOPGG_VOTES"),eventId);
    return json({success:true,status:event.status,attempts:event.attempts});
  } catch(error) {
    console.error("[NEXUS CONTROL] Error confirmando voto:",error?.stack || error?.message || error);
    return json({error:"No se pudo confirmar el evento."},500);
  }
}
