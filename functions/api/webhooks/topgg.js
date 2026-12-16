import { json } from "../../_lib/auth.js";

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), value => value.toString(16).padStart(2, "0")).join("");
}

async function verifySignature(rawBody, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map(part => {
    const index = part.indexOf("=");
    return index > 0 ? [part.slice(0,index).trim(),part.slice(index+1).trim()] : ["",""];
  }));
  const timestamp = parts.t;
  const received = parts.v1;
  if (!timestamp || !/^[0-9]+$/.test(timestamp) || !/^[a-f0-9]{64}$/i.test(received || "")) return false;
  const seconds = Number(timestamp);
  if (!Number.isSafeInteger(seconds) || Math.abs(Math.floor(Date.now()/1000)-seconds) > 300) return false;
  const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const digest = await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(timestamp+"."+rawBody));
  const expected = toHex(digest);
  let difference = expected.length ^ received.length;
  for(let i=0;i<Math.max(expected.length,received.length);i++)
    difference |= (expected.charCodeAt(i)||0) ^ (received.toLowerCase().charCodeAt(i)||0);
  return difference === 0;
}

// Top.gg v1 wraps vote data in { type, data }; v0 used a flat payload.
function readUserId(payload) {
  return payload?.data?.user?.platform_id || payload?.data?.user?.id ||
    payload?.data?.user_id || payload?.user || payload?.user_id || "";
}

function readType(payload) {
  if (payload?.type === "webhook.test") return "test";
  if (payload?.type === "vote.create") return "upvote";
  return payload?.type || payload?.data?.type || payload?.event || "upvote";
}

function readEventId(payload, signature, rawBody, trace) {
  const voteId = payload?.data?.id || payload?.eventId || payload?.event_id;
  if (voteId && /^[a-zA-Z0-9:_-]{8,128}$/.test(String(voteId))) return String(voteId);
  if (/^[a-zA-Z0-9:_-]{8,128}$/.test(trace)) return trace;
  return toHex(new Uint8Array(0)); // replaced below with a deterministic body hash
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.TOPGG_WEBHOOK_SECRET) return json({ error: "El webhook de Top.gg no está configurado." },503);
    if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." },503);
    const rawBody = await request.text();
    if (rawBody.length > 65536) return json({ error: "El evento supera el tamaño permitido." },413);
    const signature = request.headers.get("x-topgg-signature") || "";
    if (!(await verifySignature(rawBody,signature,env.TOPGG_WEBHOOK_SECRET)))
      return json({ error: "Firma de Top.gg no válida." },401);

    let payload;
    try { payload = JSON.parse(rawBody); } catch { return json({ error: "El cuerpo del evento no es JSON válido." },400); }
    const userId = String(readUserId(payload) || "");
    const type = String(readType(payload) || "upvote");
    if (type !== "test" && !/^\\d{17,20}$/.test(userId))
      return json({ error: "El evento no contiene un ID de usuario válido." },400);

    const trace = request.headers.get("x-topgg-trace") || "";
    const voteId = payload?.data?.id || payload?.eventId || payload?.event_id;
    const eventId = voteId && /^[a-zA-Z0-9:_-]{8,128}$/.test(String(voteId))
      ? String(voteId)
      : (/^[a-zA-Z0-9:_-]{8,128}$/.test(trace)
        ? trace
        : toHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(signature+"."+rawBody))));
    const key = "votes:event:"+eventId;
    const existing = await env.AUTH_SESSIONS.get(key);
    if (!existing) {
      const weight = Number(payload?.data?.weight);
      const event = {
        eventId,
        userId,
        type,
        isWeekend: Number.isFinite(weight) ? weight >= 2 :
          Boolean(payload?.isWeekend ?? payload?.is_weekend ?? payload?.data?.isWeekend ?? false),
        status: "pending",
        attempts: 0,
        receivedAt: new Date().toISOString(),
        traceId: trace || null
      };
      await env.AUTH_SESSIONS.put(key,JSON.stringify(event),{expirationTtl:60*60*24*30});
    }
    return json({ received: true, duplicate: Boolean(existing) },200);
  } catch (error) {
    console.error("[NEXUS CONTROL] Error recibiendo webhook de Top.gg:",error?.stack || error?.message || error);
    return json({ error: "No se pudo recibir el voto." },500);
  }
}
