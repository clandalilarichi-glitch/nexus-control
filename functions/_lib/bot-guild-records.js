import { controlKv } from "./control-kv.js";

function parseGuildRecord(raw, prefix) {
  if (!raw) return null;
  try {
    const record = JSON.parse(raw);
    const hasStandardConfig = Boolean(record?.config) &&
      typeof record.config === "object" &&
      !Array.isArray(record.config);
    const isEconomyConfig = prefix === "economy:config:" &&
      Array.isArray(record?.items);
    if (
      !record ||
      typeof record !== "object" ||
      !/^\d{17,20}$/.test(record.guildId || "") ||
      (!hasStandardConfig && !isEconomyConfig) ||
      !record.updatedAt
    ) return null;
    return record;
  } catch {
    return null;
  }
}

/**
 * Reads module configuration records for NEXUS BOT.
 * In Neon-authoritative mode, enumerate the prefix directly in Postgres.
 * This avoids depending on the freshness/completeness of bot:global-stats
 * and does not consume Cloudflare KV list operations.
 *
 * Only the legacy KV-only mode uses bot:global-stats to avoid KV enumeration.
 */
export async function readBotGuildRecords(env, prefix) {
  const store = controlKv(env, "AUTH_SESSIONS");

  if (env.NEON_DATABASE_URL) {
    const records = [];
    let cursor = undefined;

    do {
      const page = await store.list({
        prefix,
        limit: 1000,
        ...(cursor ? { cursor } : {})
      });
      const rawRecords = await Promise.all(
        (page.keys || []).map((key) => store.get(key.name))
      );
      for (const raw of rawRecords) {
        const record = parseGuildRecord(raw, prefix);
        if (record) records.push(record);
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);

    return records;
  }

  const statsRaw = await store.get("bot:global-stats");
  if (!statsRaw) return [];

  let stats;
  try {
    stats = JSON.parse(statsRaw);
  } catch {
    return [];
  }

  const guildIds = Array.isArray(stats.guildIds)
    ? [...new Set(stats.guildIds.filter((id) => typeof id === "string" && /^\d{17,20}$/.test(id)))]
    : [];

  if (guildIds.length === 0) return [];

  const rawRecords = await Promise.all(
    guildIds.map((guildId) => store.get(prefix + guildId))
  );

  return rawRecords.map((raw) => parseGuildRecord(raw, prefix)).filter(Boolean);
}
