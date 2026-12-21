import { json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";

const STATS_KEY = "bot:global-stats";
const GUILD_IDS_KEY = "bot:installed-guild-ids";

async function safeEqual(left, right) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right)),
  ]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let difference = 0;
  for (let index = 0; index < x.length; index += 1) difference |= x[index] ^ y[index];
  return difference === 0;
}

export async function onRequestPost({ request, env }) {
  const secret = env.BOT_STATS_SECRET;
  if (!secret) return json({ error: "La integración de estadísticas no está configurada." }, 503);

  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || !(await safeEqual(supplied, secret))) {
    return json({ error: "No autorizado." }, 401);
  }

  const storage = controlKv(env, "AUTH_SESSIONS");
  if (!storage) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "El cuerpo debe ser JSON válido." }, 400);
  }

  const guildCount = body?.guildCount;
  const estimatedUserCount = body?.estimatedUserCount;
  if (!Number.isSafeInteger(guildCount) || guildCount < 0 || guildCount > 1000000) {
    return json({ error: "guildCount debe ser un entero entre 0 y 1000000." }, 400);
  }
  if (!Number.isSafeInteger(estimatedUserCount) || estimatedUserCount < 0 || estimatedUserCount > 1000000000) {
    return json({ error: "estimatedUserCount debe ser un entero entre 0 y 1000000000." }, 400);
  }

  const guildIds = body?.guildIds;
  if (guildIds !== undefined && (!Array.isArray(guildIds) || guildIds.length > 100000 || guildIds.some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id)))) {
    return json({ error: "guildIds debe ser una lista válida de identificadores de Discord." }, 400);
  }

  const updatedAt = new Date().toISOString();
  const stats = { guildCount, estimatedUserCount, updatedAt };
  await storage.put(STATS_KEY, JSON.stringify(stats));
  if (Array.isArray(guildIds)) {
    await env.AUTH_SESSIONS.put(GUILD_IDS_KEY, JSON.stringify({ guildIds: [...new Set(guildIds)], updatedAt }));
  }
  return json({ success: true, ...stats });
}
