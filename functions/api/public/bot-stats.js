import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";

const PREMIUM_OVERRIDE_PREFIX = "premium:override:";

const STATS_KEY = "bot:global-stats";
const MAX_AGE_MS = 20 * 60 * 1000;

export async function onRequestGet({ env }) {
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null }, 503);

  let raw;
  try {
    raw = await controlKv(env, "AUTH_SESSIONS").get(STATS_KEY);
  } catch (error) {
    console.error("[NEXUS CONTROL] No se pudieron leer las estadísticas desde KV:", error?.stack || error?.message || error);
    return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null }, 503);
  }

  if (!raw) return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null });

  try {
    const stats = JSON.parse(raw);
    const updatedAt = Date.parse(stats.updatedAt);
    const fresh = Number.isFinite(updatedAt) && Date.now() - updatedAt <= MAX_AGE_MS;
    if (!fresh || !Number.isSafeInteger(stats.guildCount) || stats.guildCount < 0 || !Number.isSafeInteger(stats.estimatedUserCount) || stats.estimatedUserCount < 0 || (stats.guildIds !== null && (!Array.isArray(stats.guildIds) || stats.guildIds.length !== stats.guildCount))) {
      return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: stats.updatedAt || null });
    }
    let premiumGuildCount = null;
    let freeGuildCount = null;
    if (Array.isArray(stats.guildIds)) {
      try {
        const premiumRawRecords = await Promise.all(
          stats.guildIds.map((guildId) => controlKv(env, "AUTH_SESSIONS").get(PREMIUM_OVERRIDE_PREFIX + guildId))
        );
        premiumGuildCount = premiumRawRecords.reduce((count, raw) => {
          if (!raw) return count;
          try {
            const record = JSON.parse(raw);
            return count + (record?.status === "premium_permanent" ? 1 : 0);
          } catch {
            return count;
          }
        }, 0);
        freeGuildCount = Math.max(0, stats.guildCount - premiumGuildCount);
      } catch (error) {
        console.error("[NEXUS CONTROL] No se pudieron clasificar los servidores FREE/PREMIUM:", error?.stack || error?.message || error);
      }
    }
    return json({ available: true, guildCount: stats.guildCount, estimatedUserCount: stats.estimatedUserCount, guildIds: stats.guildIds, premiumGuildCount, freeGuildCount, updatedAt: stats.updatedAt });
  } catch {
    return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null });
  }
}
