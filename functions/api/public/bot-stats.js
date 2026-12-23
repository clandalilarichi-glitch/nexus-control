import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREMIUM_OVERRIDE_PREFIX = "premium:override:";
const PREMIUM_SUBSCRIPTION_PREFIX = "premium:subscription:";
const PERMANENT_PREMIUM_GUILD_IDS = new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);
const STATS_KEY = "bot:global-stats";
const MAX_AGE_MS = 20 * 60 * 1000;

function parseRecord(raw) {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function isActivePremium(record, now = Date.now()) {
  if (!record || typeof record !== "object") return false;
  if (record.status === "premium_permanent") return true;
  if (!["trial", "premium_monthly", "premium_yearly"].includes(record.status)) return false;
  const expiry = Date.parse(record.expiresAt || "");
  return Number.isFinite(expiry) && expiry > now;
}

function countConfiguredModerationRules(records) {
  return records.reduce((total, record) => {
    const config = record?.config;
    if (!config || typeof config !== "object" || config.enabled !== true) return total;
    let count = 0;
    if (config.progressive_enabled === true && Array.isArray(config.progressive_rules)) {
      count += config.progressive_rules.filter((rule) =>
        rule && Number.isInteger(rule.warnings) && ["timeout", "kick", "ban"].includes(rule.action)
      ).length;
    }
    if (config.antispam?.enabled === true) {
      count += ["repeated_messages", "mass_mentions", "suspicious_links"]
        .filter((key) => config.antispam[key] === true).length;
    }
    if (config.antiraid?.enabled === true) count += 1;
    return total + count;
  }, 0);
}

export async function onRequestGet({ env }) {
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) {
    return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, premiumGuildCount: null, freeGuildCount: null, autoModerationRuleCount: null, updatedAt: null }, 503);
  }

  let raw;
  try {
    raw = await controlKv(env, "AUTH_SESSIONS").get(STATS_KEY);
  } catch (error) {
    console.error("[NEXUS CONTROL] No se pudieron leer las estadísticas:", error?.stack || error?.message || error);
    return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, premiumGuildCount: null, freeGuildCount: null, autoModerationRuleCount: null, updatedAt: null }, 503);
  }
  if (!raw) return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, premiumGuildCount: null, freeGuildCount: null, autoModerationRuleCount: null, updatedAt: null });

  try {
    const stats = JSON.parse(raw);
    const updatedAt = Date.parse(stats.updatedAt);
    const fresh = Number.isFinite(updatedAt) && Date.now() - updatedAt <= MAX_AGE_MS;
    if (!fresh || !Number.isSafeInteger(stats.guildCount) || stats.guildCount < 0 ||
        !Number.isSafeInteger(stats.estimatedUserCount) || stats.estimatedUserCount < 0 ||
        (stats.guildIds !== null && (!Array.isArray(stats.guildIds) || stats.guildIds.length !== stats.guildCount))) {
      return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, premiumGuildCount: null, freeGuildCount: null, autoModerationRuleCount: null, updatedAt: stats.updatedAt || null });
    }

    let premiumGuildCount = null;
    let freeGuildCount = null;
    let autoModerationRuleCount = null;
    if (Array.isArray(stats.guildIds)) {
      const guildIds = [...new Set(stats.guildIds.filter((id) => typeof id === "string" && /^\d{17,20}$/.test(id)))];
      try {
        const records = await Promise.all(guildIds.map(async (guildId) => {
          const [overrideRaw, subscriptionRaw] = await Promise.all([
            controlKv(env, "AUTH_SESSIONS").get(PREMIUM_OVERRIDE_PREFIX + guildId),
            controlKv(env, "AUTH_SESSIONS").get(PREMIUM_SUBSCRIPTION_PREFIX + guildId)
          ]);
          return { guildId, override: parseRecord(overrideRaw), subscription: parseRecord(subscriptionRaw) };
        }));
        const premiumIds = new Set(guildIds.filter((id) => PERMANENT_PREMIUM_GUILD_IDS.has(id)));
        for (const item of records) {
          if (isActivePremium(item.override) || isActivePremium(item.subscription)) premiumIds.add(item.guildId);
        }
        premiumGuildCount = premiumIds.size;
        freeGuildCount = Math.max(0, stats.guildCount - premiumGuildCount);
      } catch (error) {
        console.error("[NEXUS CONTROL] No se pudieron clasificar los servidores FREE/PREMIUM:", error?.stack || error?.message || error);
      }
      try {
        const moderationRecords = await readBotGuildRecords(env, "moderation:config:");
        autoModerationRuleCount = countConfiguredModerationRules(moderationRecords);
      } catch (error) {
        console.error("[NEXUS CONTROL] No se pudieron leer las reglas de automoderación:", error?.stack || error?.message || error);
      }
    }

    return json({
      available: true, guildCount: stats.guildCount, estimatedUserCount: stats.estimatedUserCount,
      guildIds: stats.guildIds, premiumGuildCount, freeGuildCount, autoModerationRuleCount,
      updatedAt: stats.updatedAt
    });
  } catch {
    return json({ available: false, guildCount: null, estimatedUserCount: null, guildIds: null, premiumGuildCount: null, freeGuildCount: null, autoModerationRuleCount: null, updatedAt: null });
  }
}
