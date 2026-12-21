import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREFIX = "premium:override:";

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

export async function onRequestGet({ request, env }) {
  try {
  const secret = env.BOT_STATS_SECRET;
  if (!secret) return json({ error: "La integración del bot no está configurada." }, 503);
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || !(await safeEqual(supplied, secret))) return json({ error: "No autorizado." }, 401);
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  const records = await readBotGuildRecords(env, PREFIX);
  const entitlements = records.flatMap((record) => {
    if (record?.guildId && record.status === "premium_permanent") {
      return [{ guildId: record.guildId, status: record.status, updatedAt: record.updatedAt }];
    }
    return [];
  });
  return json({ entitlements, count: entitlements.length, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[NEXUS CONTROL] Error interno en premium-entitlements.js:", error?.stack || error?.message || error);
    return json({ error: "Error interno al consultar la configuración.", endpoint: "premium-entitlements.js", detail: String(error?.message || error || "Error desconocido") }, 500);
  }
}
