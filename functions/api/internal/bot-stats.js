import { json } from "../../_lib/auth.js";

const STATS_KEY = "bot:global-stats";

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

  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "El cuerpo debe ser JSON válido." }, 400);
  }

  const guildCount = body?.guildCount;
  const estimatedUserCount = body?.estimatedUserCount;
  const guildIds = body?.guildIds;
  if (!Number.isSafeInteger(guildCount) || guildCount < 0 || guildCount > 1000000) {
    return json({ error: "guildCount debe ser un entero entre 0 y 1000000." }, 400);
  }
  if (!Number.isSafeInteger(estimatedUserCount) || estimatedUserCount < 0 || estimatedUserCount > 1000000000) {
    return json({ error: "estimatedUserCount debe ser un entero entre 0 y 1000000000." }, 400);
  }

  if (guildIds !== undefined && guildIds !== null &&
      (!Array.isArray(guildIds) || guildIds.length !== guildCount || guildIds.length > 100000 ||
       guildIds.some((id) => typeof id !== "string" || !/^\\d{17,20}$/.test(id)) ||
       new Set(guildIds).size !== guildIds.length)) {
    return json({ error: "guildIds debe contener los IDs únicos de los servidores del bot." }, 400);
  }

  const stats = {
    guildCount,
    estimatedUserCount,
    guildIds: Array.isArray(guildIds) ? guildIds : null,
    updatedAt: new Date().toISOString()
  };

  try {
    await env.AUTH_SESSIONS.put(STATS_KEY, JSON.stringify(stats));
  } catch (error) {
    console.error("[NEXUS CONTROL] No se pudieron guardar las estadísticas en KV:", error?.stack || error?.message || error);
    return json({ error: "No se pudieron guardar las estadísticas. Comprueba los límites y el estado de Cloudflare KV." }, 503);
  }

  return json({ success: true, ...stats });
}
