import { neon } from "@neondatabase/serverless";

const PAGE_SIZE = 1000;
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

/** KV-compatible Neon storage with legacy fallback and transitional dual writes. */
export function controlKv(env, bindingName) {
  const legacy = env[bindingName];
  if (!env.NEON_DATABASE_URL) return legacy || null;
  const sql = neon(env.NEON_DATABASE_URL);
  const namespace = bindingName;

  return {
    async get(key, options = {}) {
      const rows = await sql`SELECT value FROM control_kv
        WHERE namespace = ${namespace} AND key = ${String(key)}
          AND (expires_at IS NULL OR expires_at > NOW()) LIMIT 1`;
      let value = rows[0]?.value;
      if (value === undefined && legacy) {
        value = await legacy.get(key);
        if (value !== null && value !== undefined) {
          await sql`INSERT INTO control_kv (namespace, key, value)
            VALUES (${namespace}, ${String(key)}, ${String(value)})
            ON CONFLICT (namespace, key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
        }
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
          metadata = EXCLUDED.metadata, expires_at = EXCLUDED.expires_at, updated_at = NOW()`;
      if (legacy) await legacy.put(key, value, options);
    },

    async delete(key) {
      await sql`DELETE FROM control_kv WHERE namespace = ${namespace} AND key = ${String(key)}`;
      if (legacy) await legacy.delete(key);
    },

    async list(options = {}) {
      const prefix = String(options.prefix || "");
      const cursor = decodeCursor(options.cursor);
      const limit = Math.max(1, Math.min(PAGE_SIZE, Number(options.limit) || PAGE_SIZE));
      const rows = options.reverse
        ? await sql`SELECT key, expires_at, metadata FROM control_kv
            WHERE namespace = ${namespace} AND (expires_at IS NULL OR expires_at > NOW())
              AND LEFT(key, LENGTH(${prefix})) = ${prefix} AND (${cursor}::text IS NULL OR key < ${cursor})
            ORDER BY key DESC LIMIT ${limit + 1}`
        : await sql`SELECT key, expires_at, metadata FROM control_kv
            WHERE namespace = ${namespace} AND (expires_at IS NULL OR expires_at > NOW())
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
