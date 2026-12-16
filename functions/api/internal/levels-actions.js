import { json } from "../../_lib/auth.js";

async function safeEqual(left, right) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right))
  ]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let difference = 0;
  for (let index = 0; index < x.length; index += 1) difference |= x[index] ^ y[index];
  return difference === 0;
}

async function authorize(request, env) {
  const secret = env.BOT_STATS_SECRET;
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  return Boolean(secret && supplied && await safeEqual(supplied, secret));
}

export async function onRequestGet({ request, env }) {
  if (!(await authorize(request, env))) return json({ error: "No autorizado." }, 401);
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  const actions = [];
  let cursor;
  do {
    const page = await env.AUTH_SESSIONS.list({ prefix: "levels:action:", cursor, limit: 100 });
    for (const key of page.keys) {
      const raw = await env.AUTH_SESSIONS.get(key.name);
      if (!raw) continue;
      try {
        const action = JSON.parse(raw);
        if (action.status === "pending") actions.push(action);
      } catch { /* Ignorar entradas dañadas sin detener la cola. */ }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor && actions.length < 100);
  actions.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  return json({ actions: actions.slice(0, 100) });
}

export async function onRequestPost({ request, env }) {
  if (!(await authorize(request, env))) return json({ error: "No autorizado." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  if (!/^[a-zA-Z0-9_-]{16,64}$/.test(body?.actionId || "") || !["completed", "failed"].includes(body?.result))
    return json({ error: "Confirmación no válida." }, 400);
  let cursor;
  do {
    const page = await env.AUTH_SESSIONS.list({ prefix: "levels:action:", cursor, limit: 100 });
    for (const key of page.keys) {
      if (!key.name.endsWith(":" + body.actionId)) continue;
      const raw = await env.AUTH_SESSIONS.get(key.name);
      if (!raw) return json({ error: "La operación ya no existe." }, 404);
      const action = JSON.parse(raw);
      if (action.status !== "pending") return json({ success: true, duplicate: true });
      const updated = {
        ...action,
        status: body.result,
        processedAt: new Date().toISOString(),
        error: typeof body.error === "string" ? body.error.slice(0, 300) : null,
        before: Number.isSafeInteger(body.before) ? body.before : null,
        after: Number.isSafeInteger(body.after) ? body.after : null
      };
      await env.AUTH_SESSIONS.put(key.name, JSON.stringify(updated), { expirationTtl: 60 * 60 * 24 * 7 });
      return json({ success: true });
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return json({ error: "No se encontró la operación." }, 404);
}
