import { neon } from "@neondatabase/serverless";
import { json } from "../../_lib/auth.js";

const NAMESPACES = new Set(["AUTH_SESSIONS", "TOPGG_VOTES"]);
const PAGE_LIMIT = 500;

function stableJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(",")}}`;
}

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
  let skippedEphemeralSessions = 0;
  let mismatched = 0;
  let preservedConflicts = 0;
  let preservedDeleted = 0;
  const mismatchedKeys = [];
  const preservedConflictKeys = [];
  const preservedDeletedKeys = [];

  // OAuth sessions expire after seven days. They are intentionally not migrated:
  // users with an old session simply sign in again. This avoids spending the KV
  // daily read quota copying disposable session records.
  const keysToMigrate = namespace === "AUTH_SESSIONS"
    ? page.keys.filter((entry) => !entry.name.startsWith("session:"))
    : page.keys;

  // Cloudflare bulk KV reads accept up to 100 keys and are billed per key.
  // Read only durable records, in bounded batches, then insert the whole page
  // with one PostgreSQL statement to stay below the Workers subrequest limit.
  const records = [];
  for (let i = 0; i < keysToMigrate.length; i += 100) {
    const batch = keysToMigrate.slice(i, i + 100);
    const values = await binding.get(batch.map((entry) => entry.name));
    for (const entry of batch) {
      const value = values instanceof Map ? values.get(entry.name) : values?.[entry.name];
      if (value === null || value === undefined) {
        skipped += 1;
        continue;
      }
      records.push({
        key: entry.name,
        value: String(value),
        metadata: entry.metadata ?? null,
        expires_at: entry.expiration ? new Date(entry.expiration * 1000).toISOString() : null
      });
    }
  }

  if (records.length) {
    const payload = JSON.stringify(records);
    const inserted = await sql`INSERT INTO control_kv (namespace, key, value, metadata, expires_at)
      SELECT ${namespace}, item.key, item.value, item.metadata, item.expires_at
      FROM jsonb_to_recordset(${payload}::jsonb)
        AS item(key text, value text, metadata jsonb, expires_at timestamptz)
      ON CONFLICT (namespace, key) DO NOTHING
      RETURNING key`;
    migrated = inserted.length;
    alreadyPresent = records.length - migrated;

    // Reconcile every source record against the destination, including rows
    // that already existed. Never treat ON CONFLICT DO NOTHING as proof that
    // the source and destination contain the same data.
    const destination = await sql`SELECT target.key, target.value, target.metadata,
        target.expires_at, target.deleted_at
      FROM control_kv AS target
      INNER JOIN jsonb_to_recordset(${payload}::jsonb)
        AS item(key text) ON item.key = target.key
      WHERE target.namespace = ${namespace}`;
    const byKey = new Map(destination.map((row) => [row.key, row]));
    for (const source of records) {
      const target = byKey.get(source.key);
      if (!target) {
        mismatched += 1;
        mismatchedKeys.push(source.key);
        continue;
      }
      // KV exposes expiration in whole epoch seconds; normalize Neon timestamps
      // to the same precision to avoid false mismatches from millisecond values.
      const sourceExpiry = source.expires_at ? Math.floor(Date.parse(source.expires_at) / 1000) : null;
      const targetExpiry = target.expires_at ? Math.floor(new Date(target.expires_at).getTime() / 1000) : null;
      const targetMetadata = typeof target.metadata === "string" ? JSON.parse(target.metadata) : target.metadata;
      // Neon is authoritative whenever NEON_DATABASE_URL is configured.
      // Existing Neon rows may have newer writes than the legacy KV snapshot.
      // Preserve those rows (including tombstones) instead of overwriting them
      // or blocking the import. Only a missing destination row is a mismatch.
      if (target.deleted_at != null) {
        preservedDeleted += 1;
        preservedDeletedKeys.push(source.key);
        continue;
      }
      const same = target.value === source.value
        && stableJson(targetMetadata ?? null) === stableJson(source.metadata ?? null)
        && sourceExpiry === targetExpiry;
      if (!same) {
        preservedConflicts += 1;
        preservedConflictKeys.push(source.key);
      }
    }
  }
  skippedEphemeralSessions = page.keys.length - keysToMigrate.length;

  return json({
    namespace,
    migrated,
    alreadyPresent,
    skipped,
    skippedEphemeralSessions,
    preservedConflicts,
    preservedConflictKeys,
    preservedDeleted,
    preservedDeletedKeys,
    mismatched,
    mismatchedKeys,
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

  let mismatchedIds = [];
  let preservedConflictIds = [];
  let migrated = 0;
  if (rows.length) {
    const payload = JSON.stringify(rows);
    const inserted = await sql`INSERT INTO control_web_analytics_events
      (id, occurred_at, event_date, page_path, referrer_host, device_type, country_code, visitor_hash)
      SELECT item.id, item.occurred_at, item.event_date, item.page_path,
        item.referrer_host, item.device_type, item.country_code, item.visitor_hash
      FROM jsonb_to_recordset(${payload}::jsonb) AS item(
        id bigint, occurred_at timestamptz, event_date date, page_path text,
        referrer_host varchar, device_type varchar, country_code char(2), visitor_hash char(64)
      )
      ON CONFLICT (id) DO NOTHING
      RETURNING id`;
    migrated = inserted.length;

    // Neon is authoritative: preserve existing rows when their values differ
    // from the older D1 snapshot. Only rows absent from Neon block the cursor.
    const conflicts = await sql`SELECT source.id
      FROM jsonb_to_recordset(${payload}::jsonb) AS source(
        id bigint, occurred_at timestamptz, event_date date, page_path text,
        referrer_host varchar, device_type varchar, country_code char(2), visitor_hash char(64)
      )
      INNER JOIN control_web_analytics_events AS target ON target.id = source.id
      WHERE target.occurred_at IS DISTINCT FROM source.occurred_at
        OR target.event_date IS DISTINCT FROM source.event_date
        OR target.page_path IS DISTINCT FROM source.page_path
        OR target.referrer_host IS DISTINCT FROM source.referrer_host
        OR target.device_type IS DISTINCT FROM source.device_type
        OR target.country_code IS DISTINCT FROM source.country_code
        OR target.visitor_hash IS DISTINCT FROM source.visitor_hash`;
    preservedConflictIds = conflicts.map((row) => Number(row.id));

    const missing = await sql`SELECT source.id
      FROM jsonb_to_recordset(${payload}::jsonb) AS source(id bigint)
      LEFT JOIN control_web_analytics_events AS target ON target.id = source.id
      WHERE target.id IS NULL`;
    mismatchedIds = missing.map((row) => Number(row.id));
  }
  const lastId = rows.length ? Number(rows[rows.length - 1].id) : afterId;
  const complete = rows.length < PAGE_LIMIT;
  if (complete) {
    await sql`SELECT setval(
      pg_get_serial_sequence('control_web_analytics_events', 'id'),
      COALESCE(MAX(id), 1), MAX(id) IS NOT NULL
    ) FROM control_web_analytics_events`;
  }
  return json({
    namespace: "NEXUS_ANALYTICS",
    migrated,
    alreadyPresent: rows.length - migrated,
    preservedConflicts: preservedConflictIds.length,
    preservedConflictIds,
    mismatched: mismatchedIds.length,
    mismatchedIds,
    complete,
    nextAfterId: lastId
  });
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
    const message = String(error?.message || error || "");
    console.error("[CONTROL_STORAGE_MIGRATION] Error:", error?.stack || message);
    if (/KV get\(\) limit exceeded/i.test(message)) {
      return json({
        error: "Se alcanzó el límite diario de lecturas de Cloudflare KV.",
        code: "KV_DAILY_READ_LIMIT",
        detail: "No se ha completado este lote. Reintenta cuando Cloudflare restablezca la cuota; los lotes anteriores permanecen guardados en Neon."
      }, 429);
    }
    return json({ error: "No se pudo completar este lote de migración.", detail: message.slice(0, 240) }, 500);
  }
}
