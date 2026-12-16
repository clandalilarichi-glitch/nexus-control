import { json } from "../../_lib/auth.js";

async function authorized(request, env) {
  const expected = env.BOT_STATS_SECRET || "";
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const encoder = new TextEncoder();
  const [a,b] = await Promise.all([crypto.subtle.digest("SHA-256", encoder.encode(expected)), crypto.subtle.digest("SHA-256", encoder.encode(supplied))]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0; for (let i=0;i<x.length;i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function onRequestGet({ request, env }) {
  if (!(await authorized(request, env))) return json({ error: "No autorizado." }, 401);
  const requests = [];
  let cursor;
  do {
    const page = await env.AUTH_SESSIONS.list({ prefix: "levels:data:", cursor, limit: 100 });
    for (const key of page.keys) {
      const raw = await env.AUTH_SESSIONS.get(key.name);
      if (!raw) continue;
      try { const item = JSON.parse(raw); if (item.status === "pending") requests.push(item); } catch {}
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor && requests.length < 50);
  requests.sort((a,b) => a.createdAt.localeCompare(b.createdAt));
  return json({ requests: requests.slice(0,50) });
}

export async function onRequestPost({ request, env }) {
  if (!(await authorized(request, env))) return json({ error: "No autorizado." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  if (!/^[a-f0-9-]{36}$/i.test(body?.requestId || "") || typeof body?.guildId !== "string" || !/^\d{17,20}$/.test(body.guildId))
    return json({ error: "Respuesta no válida." }, 400);
  const key = `levels:data:${body.guildId}:${body.requestId}`;
  const raw = await env.AUTH_SESSIONS.get(key);
  if (!raw) return json({ error: "Solicitud no encontrada." }, 404);
  const record = JSON.parse(raw);
  if (record.status !== "pending") return json({ success: true, duplicate: true });
  const result = body.error ? null : body.result;
  await env.AUTH_SESSIONS.put(key, JSON.stringify({ ...record, status: body.error ? "failed" : "completed", result, error: typeof body.error === "string" ? body.error.slice(0,250) : null, processedAt: new Date().toISOString() }), { expirationTtl: 300 });
  return json({ success: true });
}
