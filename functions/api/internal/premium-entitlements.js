import { json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";

const OVERRIDE_PREFIX = "premium:override:";
const SUBSCRIPTION_PREFIX = "premium:subscription:";
const ACTIVE_STATUSES = new Set(["trial", "premium_monthly", "premium_yearly", "premium_permanent"]);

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

async function readPrefix(storage, prefix) {
  const records = [];
  let cursor;
  do {
    const page = await storage.list({ prefix, cursor, limit: 1000 });
    for (const key of page.keys) {
      const raw = await storage.get(key.name);
      if (!raw) continue;
      try {
        const record = JSON.parse(raw);
        if (record?.guildId && /^\d{17,20}$/.test(record.guildId)) records.push(record);
      } catch {
        // Ignore malformed records without failing the complete entitlement feed.
      }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return records;
}

export async function onRequestGet({ request, env }) {
  const secret = env.BOT_STATS_SECRET;
  if (!secret) return json({ error: "La integración del bot no está configurada." }, 503);
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || !(await safeEqual(supplied, secret))) return json({ error: "No autorizado." }, 401);
  const storage = controlKv(env, "AUTH_SESSIONS");
  if (!storage) return json({ error: "Almacenamiento no disponible." }, 503);

  try {
    const [overrides, subscriptions] = await Promise.all([
      readPrefix(storage, OVERRIDE_PREFIX),
      readPrefix(storage, SUBSCRIPTION_PREFIX)
    ]);
    const now = Date.now();
    const effective = new Map();

    for (const record of [...subscriptions, ...overrides]) {
      const status = record.status;
      if (!ACTIVE_STATUSES.has(status)) continue;
      if (status !== "premium_permanent") {
        const expiry = Date.parse(record.expiresAt || "");
        if (!Number.isFinite(expiry) || expiry <= now) continue;
      }
      const existing = effective.get(record.guildId);
      if (!existing || status === "premium_permanent" || Date.parse(record.updatedAt || 0) > Date.parse(existing.updatedAt || 0)) {
        effective.set(record.guildId, {
          guildId: record.guildId,
          status,
          expiresAt: record.expiresAt || null,
          trialUsed: record.trialUsed === true,
          updatedAt: record.updatedAt || null
        });
      }
    }

    return json({
      entitlements: [...effective.values()],
      count: effective.size,
      updatedAt: new Date().toISOString()
    });
  } catch {
    return json({ error: "No se pudieron consultar las suscripciones." }, 502);
  }
}
