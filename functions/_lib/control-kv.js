import { neon } from "@neondatabase/serverless";

const PAGE_SIZE = 1000;
const neonOnly = (env) => String(env.NEXUS_STORAGE_MODE || "").toLowerCase() === "neon";
const decodeCursor = (cursor) => {
  if (!cursor) return null;
  try { return atob(cursor.replace(/-/g, "+").replace(/_/g, "/")); } catch { return null; }
};
const encodeCursor = (value) => btoa(value).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const parseMetadata = (value) => {
  if (!value) return null;
  if (typeof value === "object") return value;
  try { return JSON.parse(value); } catch { return null; }
};

/**
 * KV-compatible Neon storage.
 * Transitional mode (default): Neon first, legacy KV fallback and secondary writes.
 * Neon-only mode: no KV reads, writes, deletes, or fallback at all.
 * Enable with NEXUS_STORAGE_MODE=neon only after the one-time import is verified.
 */
export function controlKv(env, bindingName) {
  const legacy = neonOnly(env) ? null : env[bindingName];
  if (!env.NEON_DATABASE_URL) {
    if (neonOnly(env)) throw new Error("NEXUS_STORAGE_MODE=neon requiere NEON_DATABASE_URL.");
    return legacy || null;
  }
  const sql = neon(env.NEON_DATABASE_URL);
  const namespace = bindingName;

  return {
    async get(key, options = {}) {
      const rows = await sql`SELECT value, deleted_at, expires_at FROM control_kv
        WHERE namespace = ${namespace} AND key = ${String(key)}
        LIMIT 1`;
      if (rows[0]?.deleted_at) return null;
      let value = rows[0]?.value;
      if (rows[0] && rows[0].expires_at && new Date(rows[0].expires_at).getTime() <= Date.now()) {
        return null;
      }
      if ((value === undefined || value === null) && legacy) {
        value = await legacy.get(key);
      }
      if (value === undefined || value === null) return null;
      if (options?.type === "json") {
        try { return JSON.parse(value); } catch { return null; }
      }
      return value;
    },

    async put(key, value, options = {}) {
      const ttl = Number(options.expirationTtl);
      const expiresAt = Number.isFinite(ttl) && ttl > 0
        ? new Date(Date.now() + ttl * 1000)
        : options.expiration ? new Date(Number(options.expiration) * 1000) : null;
      const metadata = options.metadata === undefined ? null : JSON.stringify(options.metadata);
      await sql`INSERT INTO control_kv (namespace, key, value, metadata, expires_at)
        VALUES (${namespace}, ${String(key)}, ${String(value)}, ${metadata}::jsonb, ${expiresAt})
        ON CONFLICT (namespace, key) DO UPDATE SET value = EXCLUDED.value,
          metadata = EXCLUDED.metadata, expires_at = EXCLUDED.expires_at,
          deleted_at = NULL, updated_at = NOW()`;
      if (legacy) {
        try { await legacy.put(key, value, options); }
        catch (error) { console.warn("[CONTROL_KV] Neon guardó el dato, pero falló la escritura secundaria en KV:", error?.message || error); }
      }
    },

    async delete(key) {
      await sql`INSERT INTO control_kv (namespace, key, value, deleted_at)
        VALUES (${namespace}, ${String(key)}, '', NOW())
        ON CONFLICT (namespace, key) DO UPDATE SET value = '',
          metadata = NULL, expires_at = NULL, deleted_at = NOW(), updated_at = NOW()`;
      if (legacy) {
        try { await legacy.delete(key); }
        catch (error) { console.warn("[CONTROL_KV] La clave quedó borrada en Neon, pero falló el borrado secundario en KV:", error?.message || error); }
      }
    },

    async list(options = {}) {
      const prefix = String(options.prefix || "");
      const cursor = decodeCursor(options.cursor);
      const limit = Math.max(1, Math.min(PAGE_SIZE, Number(options.limit) || PAGE_SIZE));
      const rows = options.reverse
        ? await sql`SELECT key, expires_at, metadata FROM control_kv
            WHERE namespace = ${namespace} AND deleted_at IS NULL
              AND (expires_at IS NULL OR expires_at > NOW())
              AND LEFT(key, LENGTH(${prefix})) = ${prefix} AND (${cursor}::text IS NULL OR key < ${cursor})
            ORDER BY key DESC LIMIT ${limit + 1}`
        : await sql`SELECT key, expires_at, metadata FROM control_kv
            WHERE namespace = ${namespace} AND deleted_at IS NULL
              AND (expires_at IS NULL OR expires_at > NOW())
              AND LEFT(key, LENGTH(${prefix})) = ${prefix} AND (${cursor}::text IS NULL OR key > ${cursor})
            ORDER BY key ASC LIMIT ${limit + 1}`;
      const keys = rows.slice(0, limit).map(row => ({
        name: row.key,
        ...(row.expires_at ? { expiration: Math.floor(new Date(row.expires_at).getTime() / 1000) } : {}),
        ...(parseMetadata(row.metadata) ? { metadata: parseMetadata(row.metadata) } : {})
      }));
      return {
        keys,
        list_complete: rows.length <= limit,
        ...(rows.length > limit && keys.length ? { cursor: encodeCursor(keys[keys.length - 1].name) } : {})
      };
    }
  };
}
