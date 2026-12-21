import { neon } from "@neondatabase/serverless";
import { json } from "../../_lib/auth.js";

const NAMESPACES = new Set(["AUTH_SESSIONS", "TOPGG_VOTES"]);
const PAGE_LIMIT = 500;

async function safeEqual(left, right) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right))
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < x.length; i += 1) difference |= x[i] ^ y[i];
  return difference === 0;
}

async function authorized(request, env) {
  const secret = env.BOT_STATS_SECRET || "";
  const header = request.headers.get("Authorization") || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7) : "";
  return Boolean(secret && supplied && await safeEqual(secret, supplied));
}

async function migrateKvPage(env, body) {
  const namespace = String(body.namespace || "");
  if (!NAMESPACES.has(namespace)) return json({ error: "Namespace no permitido." }, 400);
  const binding = env[namespace];
  if (!binding) return json({ error: "El namespace de origen no está disponible." }, 503);
  const sql = neon(env.NEON_DATABASE_URL);
  const page = await binding.list({
    limit: PAGE_LIMIT,
    ...(typeof body.cursor === "string" && body.cursor ? { cursor: body.cursor } : {})
  });

  let migrated = 0;
  let alreadyPresent = 0;
  let skipped = 0;
  for (let i = 0; i < page.keys.length; i += 20) {
    const batch = page.keys.slice(i, i + 20);
    const results = await Promise.all(batch.map(async (entry) => {
      const item = typeof binding.getWithMetadata === "function"
        ? await binding.getWithMetadata(entry.name)
        : { value: await binding.get(entry.name), metadata: entry.metadata };
      if (item.value === null || item.value === undefined) return "missing";
      const expiresAt = entry.expiration ? new Date(entry.expiration * 1000) : null;
      const inserted = await sql`INSERT INTO control_kv (namespace, key, value, metadata, expires_at)
        VALUES (${namespace}, ${entry.name}, ${String(item.value)},
          ${item.metadata == null ? null : JSON.stringify(item.metadata)}::jsonb, ${expiresAt})
        ON CONFLICT (namespace, key) DO NOTHING
        RETURNING key`;
      return inserted.length ? "migrated" : "alreadyPresent";
    }));
    migrated += results.filter(value => value === "migrated").length;
    alreadyPresent += results.filter(value => value === "alreadyPresent").length;
    skipped += results.filter(value => value === "missing").length;
  }

  return json({
    namespace,
    migrated,
    alreadyPresent,
    skipped,
    complete: Boolean(page.list_complete),
    nextCursor: page.list_complete ? null : page.cursor || null
  });
}

async function migrateAnalyticsPage(env, body) {
  if (!env.NEXUS_ANALYTICS) return json({ error: "D1 de analítica no disponible." }, 503);
  const sql = neon(env.NEON_DATABASE_URL);
  const afterId = Math.max(0, Number(body.afterId) || 0);
  const source = await env.NEXUS_ANALYTICS.prepare(
    "SELECT id, occurred_at, event_date, page_path, referrer_host, device_type, country_code, visitor_hash FROM web_analytics_events WHERE id > ? ORDER BY id ASC LIMIT ?"
  ).bind(afterId, PAGE_LIMIT).all();
  const rows = source.results || [];

  for (let i = 0; i < rows.length; i += 20) {
    await Promise.all(rows.slice(i, i + 20).map(row => sql`INSERT INTO control_web_analytics_events
      (id, occurred_at, event_date, page_path, referrer_host, device_type, country_code, visitor_hash)
      VALUES (${row.id}, ${row.occurred_at}, ${row.event_date}, ${row.page_path},
        ${row.referrer_host}, ${row.device_type}, ${row.country_code}, ${row.visitor_hash})
      ON CONFLICT (id) DO NOTHING`));
  }
  const lastId = rows.length ? Number(rows[rows.length - 1].id) : afterId;
  const complete = rows.length < PAGE_LIMIT;
  if (complete) {
    await sql`SELECT setval(
      pg_get_serial_sequence('control_web_analytics_events', 'id'),
      COALESCE(MAX(id), 1), MAX(id) IS NOT NULL
    ) FROM control_web_analytics_events`;
  }
  return json({ namespace: "NEXUS_ANALYTICS", migrated: rows.length, complete, nextAfterId: lastId });
}

export async function onRequestPost({ request, env }) {
  try {
    if (!(await authorized(request, env))) return json({ error: "No autorizado." }, 401);
    if (!env.NEON_DATABASE_URL) return json({ error: "NEON_DATABASE_URL no está configurada." }, 503);
    let body;
    try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
    if (body.source === "analytics") return await migrateAnalyticsPage(env, body);
    return await migrateKvPage(env, body);
  } catch (error) {
    console.error("[CONTROL_STORAGE_MIGRATION] Error:", error?.stack || error?.message || error);
    return json({ error: "No se pudo completar este lote de migración." }, 500);
  }
}
