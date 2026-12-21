import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREFIX = "moderation:config:";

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

export async function onRequestGet({ request, env }) {
  try {
    const secret = env.BOT_STATS_SECRET;
    if (!secret) return json({ error: "La integración del bot no está configurada." }, 503);
    const authorization = request.headers.get("Authorization") || "";
    const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!supplied || !(await safeEqual(supplied, secret))) return json({ error: "No autorizado." }, 401);
    if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
    const records = await readBotGuildRecords(env, PREFIX);
    const configs = records.filter((value) => value?.guildId && value?.config && value?.updatedAt);
    return json({ configs, count: configs.length, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[NEXUS CONTROL] Error interno en moderation-config.js:", error?.stack || error?.message || error);
    return json({ error: "Error interno al consultar la configuración.", endpoint: "moderation-config.js", detail: String(error?.message || error || "Error desconocido") }, 500);
  }
}
