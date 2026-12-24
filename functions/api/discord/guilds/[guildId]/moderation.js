import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "moderation:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

const DEFAULT_CONFIG = {
  enabled: false,
  logs_channel_id: null,
  moderator_role_ids: [],
  warnings_enabled: true,
  warnings_dm_enabled: true,
  warnings_limit: 3,
  sanctions_dm_enabled: true,
  temporary_bans_enabled: false,
  temporary_ban_duration_minutes: 1440,
  sanction_template: "",
  progressive_enabled: false,
  progressive_rules: [
    { warnings: 3, action: "timeout", duration_minutes: 10 },
    { warnings: 5, action: "timeout", duration_minutes: 60 },
    { warnings: 7, action: "timeout", duration_minutes: 1440 }
  ],
  logs: {
    moderation: true,
    member_events: true,
    message_events: false,
    role_events: false,
    security_events: false,
    channels: { moderation: "", member_events: "", message_events: "", role_events: "", security_events: "" }
  },
  antispam: {
    enabled: false,
    repeated_messages: true,
    message_limit: 5,
    message_interval_seconds: 8,
    mass_mentions: true,
    mention_limit: 5,
    delete_messages: true,
    automatic_warnings: true,
    suspicious_links: false,
    emoji_limit: 10,
    character_limit: 1500,
    excluded_role_ids: [],
    excluded_channel_ids: [],
    automatic_sanction: "none",
    sanction_duration_minutes: 10,
    premium_message_limit: null,
    premium_message_interval_seconds: null,
    premium_mention_limit: null
  },
  antiraid: {
    enabled: false,
    join_limit: 8,
    interval_seconds: 20,
    alert_staff: true,
    premium_verification_enabled: false,
    premium_join_lock_enabled: false,
    join_lock_duration_minutes: 10,
    protection_level: "standard",
    excluded_role_ids: [],
    excluded_user_ids: [],
    automatic_action: "none"
  },
  sanction_rules_embed: { title: "", description: "", color: "#5865f2", image_url: "", footer: "", channel_id: "", publish_requested_at: "" },
  appeal_embed: { title: "", description: "", color: "#5865f2", image_url: "", footer: "", channel_id: "", publish_requested_at: "" },
  appeals: { enabled: false, review_channel_id: "", prevent_duplicate: true, appealable: { warn: false, kick: false, timeout: true, tempban: true, ban: true } }
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };

  const cacheKey = `moderation:permission:${session.sessionId}:${guildId}`;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  let guild = null;
  if (cached) {
    try { guild = JSON.parse(cached); } catch { guild = null; }
  }

  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find((item) => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey, JSON.stringify(guild), { expirationTtl: 120 });
  }

  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return { session, guild };
}

function validateConfig(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  const allowed = new Set(Object.keys(DEFAULT_CONFIG));
  for (const key of Object.keys(config)) if (!allowed.has(key)) return "Campo no permitido: " + key;

  for (const key of ["enabled", "warnings_enabled", "warnings_dm_enabled", "sanctions_dm_enabled", "temporary_bans_enabled", "progressive_enabled"]) {
    if (key in config && typeof config[key] !== "boolean") return key + " debe ser booleano.";
  }
  if ("logs_channel_id" in config && config.logs_channel_id !== null &&
      (typeof config.logs_channel_id !== "string" || !/^\d{17,20}$/.test(config.logs_channel_id))) {
    return "El canal de registros no es válido.";
  }
  if ("moderator_role_ids" in config && (!Array.isArray(config.moderator_role_ids) || config.moderator_role_ids.length > 20 ||
      config.moderator_role_ids.some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id)))) {
    return "Los roles de moderación no son válidos.";
  }
  if ("temporary_ban_duration_minutes" in config && (!Number.isInteger(config.temporary_ban_duration_minutes) || config.temporary_ban_duration_minutes < 1 || config.temporary_ban_duration_minutes > 40320)) return "La duración del baneo temporal debe estar entre 1 y 40320 minutos.";
  if ("sanction_template" in config && (typeof config.sanction_template !== "string" || config.sanction_template.length > 500)) return "La plantilla de sanción no es válida.";
  for (const key of ["sanction_rules_embed", "appeal_embed"]) {
    if (key in config) {
      const value = config[key];
      if (!value || typeof value !== "object" || Array.isArray(value)) return "La configuración del embed no es válida.";
      for (const field of ["title", "description", "color", "image_url", "footer", "publish_requested_at"]) {
        if (field in value && (typeof value[field] !== "string" || value[field].length > (field === "description" ? 4000 : 1000))) return "Campo no válido en el embed: " + field;
      }
      if ("channel_id" in value && typeof value.channel_id !== "string" || value.channel_id && !/^\\d{17,20}$/.test(value.channel_id)) return "El canal de publicación del embed no es válido.";
      if (value.color && !/^#[0-9a-fA-F]{6}$/.test(value.color)) return "El color del embed debe usar formato HEX #RRGGBB.";
      if (value.image_url && !/^https:\\/\\//i.test(value.image_url)) return "La imagen debe ser una URL HTTPS.";
    }
  }
  if ("appeals" in config) {
    const value = config.appeals;
    if (!value || typeof value !== "object" || Array.isArray(value) || ("enabled" in value && typeof value.enabled !== "boolean") || ("prevent_duplicate" in value && typeof value.prevent_duplicate !== "boolean")) return "La configuración de apelaciones no es válida.";
    if ("review_channel_id" in value && typeof value.review_channel_id !== "string" || value.review_channel_id && !/^\\d{17,20}$/.test(value.review_channel_id)) return "El canal privado de apelaciones no es válido.";
    if ("appealable" in value && (!value.appealable || typeof value.appealable !== "object" || Array.isArray(value.appealable) || Object.values(value.appealable).some(flag => typeof flag !== "boolean"))) return "Los tipos de sanción apelables no son válidos.";
  }
  if ("warnings_limit" in config && (!Number.isInteger(config.warnings_limit) || config.warnings_limit < 1 || config.warnings_limit > 100)) {
    return "El límite de avisos debe estar entre 1 y 100.";
  }
  if ("progressive_rules" in config && (!Array.isArray(config.progressive_rules) || config.progressive_rules.length > 50 ||
      config.progressive_rules.some((rule) => !rule || !Number.isInteger(rule.warnings) || rule.warnings < 1 ||
        !["timeout", "kick", "ban"].includes(rule.action) || !Number.isInteger(rule.duration_minutes) ||
        rule.duration_minutes < 0 || rule.duration_minutes > 40320))) {
    return "Las reglas de sanciones progresivas no son válidas.";
  }
  if ("logs" in config && (!config.logs || typeof config.logs !== "object" || Array.isArray(config.logs) ||
      Object.entries(config.logs).some(([key, value]) => key === "channels" ? (!value || typeof value !== "object" || Array.isArray(value) || Object.values(value).some((id) => typeof id !== "string" || (id !== "" && !/^\d{17,20}$/.test(id)))) : typeof value !== "boolean"))) return "Las opciones de registros no son válidas.";
  for (const key of ["antispam", "antiraid"]) {
    if (key in config && (!config[key] || typeof config[key] !== "object" || Array.isArray(config[key]))) {
      return "La configuración de " + key + " no es válida.";
    }
  }
  if ("antispam" in config) {
    const value = config.antispam;
    const bools = ["enabled", "repeated_messages", "mass_mentions", "delete_messages", "automatic_warnings", "suspicious_links"];
    if (bools.some((key) => key in value && typeof value[key] !== "boolean")) return "Las opciones de anti-spam deben ser booleanas.";
    const ranges = { message_limit: [2, 30], message_interval_seconds: [2, 60], mention_limit: [2, 50], emoji_limit: [1, 100], character_limit: [100, 4000], sanction_duration_minutes: [1, 40320], premium_message_limit: [2, 30], premium_message_interval_seconds: [2, 60], premium_mention_limit: [2, 50] };
    for (const [key, [min, max]] of Object.entries(ranges)) {
      if (key in value && value[key] !== null && (!Number.isInteger(value[key]) || value[key] < min || value[key] > max)) return "Valor no válido para anti-spam: " + key;
    }
    if ("automatic_sanction" in value && !["none", "timeout", "kick", "ban"].includes(value.automatic_sanction)) return "La sanción automática de anti-spam no es válida.";
    for (const key of ["excluded_role_ids", "excluded_channel_ids"]) {
      if (key in value && (!Array.isArray(value[key]) || value[key].length > 100 || value[key].some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id)))) return "Las exclusiones de anti-spam no son válidas.";
    }
  }
  if ("antiraid" in config) {
    const value = config.antiraid;
    const bools = ["enabled", "alert_staff", "premium_verification_enabled", "premium_join_lock_enabled"];
    if (bools.some((key) => key in value && typeof value[key] !== "boolean")) return "Las opciones de anti-raid deben ser booleanas.";
    const ranges = { join_limit: [3, 100], interval_seconds: [5, 300], join_lock_duration_minutes: [1, 60] };
    for (const [key, [min, max]] of Object.entries(ranges)) {
      if (key in value && (!Number.isInteger(value[key]) || value[key] < min || value[key] > max)) return "Valor no válido para anti-raid: " + key;
    }
    if ("protection_level" in value && !["standard", "high", "strict"].includes(value.protection_level)) return "El nivel de protección anti-raid no es válido.";
    if ("automatic_action" in value && !["none", "kick", "ban"].includes(value.automatic_action)) return "La medida automática anti-raid no es válida.";
    for (const key of ["excluded_role_ids", "excluded_user_ids"]) {
      if (key in value && (!Array.isArray(value[key]) || value[key].length > 100 || value[key].some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id)))) return "Las exclusiones de anti-raid no son válidas.";
    }
  }
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  let access;
  try { access = await authorizeGuild(request, env, guildId); }
  catch (error) {
    console.error("[MODERATION] Error verificando acceso a Discord:", error);
    return json({ error: "No se pudieron verificar los permisos de Discord." }, 502);
  }
  if (access.error) return access.error;
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  if (!raw) return json({ config: DEFAULT_CONFIG, updatedAt: null });
  try {
    const saved = JSON.parse(raw);
    return json({ ...saved, config: { ...DEFAULT_CONFIG, ...saved.config,
      logs: { ...DEFAULT_CONFIG.logs, ...saved.config?.logs, channels: { ...DEFAULT_CONFIG.logs.channels, ...saved.config?.logs?.channels } },
      antispam: { ...DEFAULT_CONFIG.antispam, ...saved.config?.antispam },
      antiraid: {
        ...DEFAULT_CONFIG.antiraid,
        ...saved.config?.antiraid,
        premium_verification_enabled: saved.config?.antiraid?.premium_verification_enabled
          ?? saved.config?.antiraid?.extra_verification
          ?? false,
        premium_join_lock_enabled: saved.config?.antiraid?.premium_join_lock_enabled
          ?? saved.config?.antiraid?.temporary_join_lock
          ?? false
      }
    } });
  } catch {
    return json({ error: "La configuración guardada no es válida." }, 500);
  }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  let access;
  try { access = await authorizeGuild(request, env, guildId); }
  catch (error) {
    console.error("[MODERATION] Error verificando acceso a Discord:", error);
    return json({ error: "No se pudieron verificar los permisos de Discord." }, 502);
  }
  if (access.error) return access.error;
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const validationError = validateConfig(body);
  if (validationError) return json({ error: validationError }, 400);

  const key = PREFIX + guildId;
  let current = { config: DEFAULT_CONFIG };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) {
    try { current = JSON.parse(raw); } catch { current = { config: DEFAULT_CONFIG }; }
  }
  const config = {
    ...DEFAULT_CONFIG,
    ...current.config,
    ...body,
    logs: { ...DEFAULT_CONFIG.logs, ...current.config?.logs, ...body.logs, channels: { ...DEFAULT_CONFIG.logs.channels, ...current.config?.logs?.channels, ...body.logs?.channels } },
    antispam: { ...DEFAULT_CONFIG.antispam, ...current.config?.antispam, ...body.antispam },
    antiraid: { ...DEFAULT_CONFIG.antiraid, ...current.config?.antiraid, ...body.antiraid },
    sanction_rules_embed: { ...DEFAULT_CONFIG.sanction_rules_embed, ...current.config?.sanction_rules_embed, ...body.sanction_rules_embed },
    appeal_embed: { ...DEFAULT_CONFIG.appeal_embed, ...current.config?.appeal_embed, ...body.appeal_embed },
    appeals: { ...DEFAULT_CONFIG.appeals, ...current.config?.appeals, ...body.appeals, appealable: { ...DEFAULT_CONFIG.appeals.appealable, ...current.config?.appeals?.appealable, ...body.appeals?.appealable } }
  };
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved });
}
