import { json } from "../../_lib/auth.js";

const STATS_KEY = "bot:global-stats";
const MAX_AGE_MS = 15 * 60 * 1000;

export async function onRequestGet({ env }) {
  if (!env.AUTH_SESSIONS) return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null }, 503);

  const raw = await env.AUTH_SESSIONS.get(STATS_KEY);
  if (!raw) return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null });

  try {
    const stats = JSON.parse(raw);
    const updatedAt = Date.parse(stats.updatedAt);
    const fresh = Number.isFinite(updatedAt) && Date.now() - updatedAt <= MAX_AGE_MS;
    if (!fresh || !Number.isSafeInteger(stats.guildCount) || stats.guildCount < 0 || !Number.isSafeInteger(stats.estimatedUserCount) || stats.estimatedUserCount < 0 || (stats.guildIds !== null && (!Array.isArray(stats.guildIds) || stats.guildIds.length !== stats.guildCount))) {
      return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: stats.updatedAt || null });
    }
    return json({ available: true, guildCount: stats.guildCount, estimatedUserCount: stats.estimatedUserCount, guildIds: stats.guildIds, updatedAt: stats.updatedAt });
  } catch {
    return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, updatedAt: null });
  }
}
