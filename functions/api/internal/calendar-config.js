import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREFIX = "calendar:config:";

async function equal(a, b) {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b))
  ]);
  const x = new Uint8Array(left), y = new Uint8Array(right);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function onRequestGet({ request, env }) {
  try {
    const secret = env.BOT_STATS_SECRET;
    if (!secret) return json({ error: "Integración no configurada." }, 503);
    const header = request.headers.get("Authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token || !(await equal(token, secret))) return json({ error: "No autorizado." }, 401);
    if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
    const records = await readBotGuildRecords(env, PREFIX);
    const configs = records.filter(item => item?.guildId && item?.config && item?.updatedAt);
    return json({ configs, count: configs.length });
  } catch (error) {
    console.error("[CONTROL] Error en calendar-config:", error?.stack || error);
    return json({ error: "Error interno al consultar Calendario." }, 500);
  }
}
