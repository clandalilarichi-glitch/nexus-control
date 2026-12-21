import { controlKv } from "./control-kv.js";

/**
 * Reads records for the guilds currently connected to NEXUS BOT.
 * This avoids KV list() calls, which have a daily operation quota.
 * The bot publishes its current guild IDs in bot:global-stats.
 */
export async function readBotGuildRecords(env, prefix) {
  const statsRaw = await controlKv(env, "AUTH_SESSIONS").get("bot:global-stats");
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
    guildIds.map((guildId) => controlKv(env, "AUTH_SESSIONS").get(prefix + guildId))
  );

  return rawRecords.flatMap((raw) => {
    if (!raw) return [];
    try {
      return [JSON.parse(raw)];
    } catch {
      return [];
    }
  });
}
