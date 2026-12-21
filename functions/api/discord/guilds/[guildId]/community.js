import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "community:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const ALLOWED_FIELDS = new Set([
  "enabled",
  "welcome_enabled",
  "welcome_channel_id",
  "welcome_message",
  "welcome_image_url", "welcome_embed_title", "welcome_embed_description", "welcome_embed_color", "welcome_embed_thumbnail_url",
  "goodbye_enabled",
  "goodbye_channel_id",
  "goodbye_message",
  "goodbye_image_url", "goodbye_embed_title", "goodbye_embed_description", "goodbye_embed_color", "goodbye_embed_thumbnail_url",
  "autorole_enabled",
  "autorole_role_ids",
  "presentation_enabled",
  "presentation_channel_id",
  "presentation_prompt",
  "presentation_questions",
  "community_description",
  "community_links",
  "featured_channel_ids",
  "announcements_enabled",
  "announcements_channel_id",
  "announcement_message",
  "announcement_publish_requested_at", "announcement_image_url",
  "rules_enabled",
  "rules_channel_id",
  "rules_content",
  "rules_publish_requested_at", "rules_image_url",
  "guide_enabled",
  "guide_channel_id",
  "guide_content",
  "guide_publish_requested_at", "guide_image_url",
  "daily_questions_enabled", "daily_questions_channel_id", "daily_questions_frequency", "daily_questions_time", "daily_questions_custom", "daily_questions_image_url",
  "role_panel",
  "role_panels"
]);

function validateRolePanel(panel) {
  if (!panel || typeof panel !== "object" || Array.isArray(panel)) return "Cada panel debe ser un objeto.";
  if (typeof panel.id !== "string" || !/^[a-zA-Z0-9_-]{1,40}$/.test(panel.id)) return "El identificador de un panel no es válido.";
  if (typeof panel.enabled !== "boolean") return "El estado de un panel no es válido.";
  if (!panel.enabled) return null;
  if (typeof panel.channel_id !== "string" || !/^\d{17,20}$/.test(panel.channel_id)) return "El canal de un panel no es válido.";
  if (panel.image_url !== undefined && panel.image_url !== null) {
    if (typeof panel.image_url !== "string" || panel.image_url.length > 2048) return "La imagen de un panel debe ser una URL válida.";
    try { const imageUrl = new URL(panel.image_url); if (!["http:","https:"].includes(imageUrl.protocol)) return "La imagen de un panel debe usar HTTP o HTTPS."; }
    catch { return "La imagen de un panel debe ser una URL válida."; }
  }
  if (typeof panel.title !== "string" || !panel.title.trim() || panel.title.length > 80) return "El título de cada panel debe tener entre 1 y 80 caracteres.";
  if (!["buttons","menu","reactions"].includes(panel.type)) return "El tipo de un panel no es válido.";
  if (!["single","multiple"].includes(panel.selection_mode)) return "El modo de selección de un panel no es válido.";
  if (!Array.isArray(panel.role_options) || panel.role_options.length < 1 || panel.role_options.length > 25) return "Cada panel debe incluir entre 1 y 25 roles.";
  if (panel.role_options.some(role => !role || typeof role.name !== "string" || !role.name.trim() || role.name.length > 80 || typeof role.roleId !== "string" || !/^\d{17,20}$/.test(role.roleId))) return "Revisa los nombres e IDs de los roles.";
  if (new Set(panel.role_options.map(role => role.roleId)).size !== panel.role_options.length) return "No puedes repetir roles dentro del mismo panel.";
  if (panel.type === "reactions") {
    if (panel.role_options.some(role => typeof role.emoji !== "string" || !role.emoji.trim() || role.emoji.length > 100)) return "Cada rol de un panel por reacciones debe tener un emoji válido.";
    if (new Set(panel.role_options.map(role => role.emoji.trim())).size !== panel.role_options.length) return "No puedes repetir emojis dentro del mismo panel.";
    if (panel.role_options.some(role => role.removeOnReactionRemove !== undefined && typeof role.removeOnReactionRemove !== "boolean")) return "La opción de retirar el rol debe ser verdadera o falsa.";
  }
  return null;
}

function validateConfig(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return "La configuración debe ser un objeto JSON.";
  }

  for (const [key, value] of Object.entries(input)) {
    if (!ALLOWED_FIELDS.has(key)) return "Campo no permitido: " + key;
    if (["enabled", "welcome_enabled", "goodbye_enabled", "autorole_enabled", "presentation_enabled", "announcements_enabled", "rules_enabled", "guide_enabled", "daily_questions_enabled"].includes(key) && typeof value !== "boolean") {
      return key + " debe ser booleano.";
    }
    if (["welcome_channel_id", "goodbye_channel_id", "presentation_channel_id", "announcements_channel_id", "rules_channel_id", "guide_channel_id", "daily_questions_channel_id"].includes(key) && value !== null && (typeof value !== "string" || !/^\d{17,20}$/.test(value))) {
      return key + " no es un ID de Discord válido.";
    }
    if (["welcome_message", "goodbye_message", "welcome_embed_title", "goodbye_embed_title", "presentation_prompt", "presentation_questions", "community_description", "announcement_message", "rules_content", "guide_content", "daily_questions_custom"].includes(key) && (typeof value !== "string" || value.length > 2000)) {
      return key + " debe ser texto de hasta 2000 caracteres.";
    }
    if (["welcome_embed_description", "goodbye_embed_description"].includes(key) && (typeof value !== "string" || value.length > 4000)) return key + " debe ser texto de hasta 4000 caracteres.";
    if (["welcome_embed_title", "goodbye_embed_title"].includes(key) && (typeof value !== "string" || value.length > 256)) return key + " debe tener hasta 256 caracteres.";
    if (key === "daily_questions_custom" && value.split(/\r?\n/).filter((question) => question.trim()).length > 100) return "No puedes guardar más de 100 preguntas personalizadas.";
    if (["welcome_image_url", "goodbye_image_url", "welcome_embed_thumbnail_url", "goodbye_embed_thumbnail_url", "announcement_image_url", "rules_image_url", "guide_image_url", "daily_questions_image_url"].includes(key) && value !== null) {
      if (typeof value !== "string" || value.length > 2048) return key + " debe ser una URL válida.";
      try {
        const imageUrl = new URL(value);
        if (!["http:", "https:"].includes(imageUrl.protocol)) return key + " debe usar HTTP o HTTPS.";
      } catch {
        return key + " debe ser una URL válida.";
      }
    }
    if (["welcome_embed_color", "goodbye_embed_color"].includes(key) && (typeof value !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value))) return key + " debe ser un color hexadecimal válido (#RRGGBB).";
    if (key === "autorole_role_ids" && (!Array.isArray(value) || value.length > 20 || value.some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id)))) {
      return "autorole_role_ids debe contener hasta 20 IDs de rol válidos.";
    }
    if (key === "featured_channel_ids" && (!Array.isArray(value) || value.length > 20 || value.some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id)) || new Set(value).size !== value.length)) {
      return "featured_channel_ids debe contener hasta 20 canales válidos y sin duplicados.";
    }
    if (["announcement_publish_requested_at", "rules_publish_requested_at", "guide_publish_requested_at"].includes(key) && value !== null && (typeof value !== "string" || Number.isNaN(Date.parse(value)))) {
      return "announcement_publish_requested_at debe ser una fecha válida.";
    }
    if (key === "announcements_channel_id" && value !== null && (typeof value !== "string" || !/^\d{17,20}$/.test(value))) {
      return "announcements_channel_id no es un ID de canal válido.";
    }
    if (key === "community_links" && (!Array.isArray(value) || value.length > 10 || value.some((item) => !item || typeof item.label !== "string" || !item.label.trim() || item.label.length > 60 || typeof item.url !== "string" || item.url.length > 2048 || !/^https?:\/\//i.test(item.url)))) {
      return "community_links debe contener hasta 10 enlaces HTTP o HTTPS válidos.";
    }

    if (key === "role_panel") {
      const legacyError = validateRolePanel({ id: "default", ...value });
      if (legacyError) return legacyError;
    }
    if (key === "role_panels") {
      if (!Array.isArray(value) || value.length > 20) return "Puedes configurar hasta 20 paneles de roles.";
      const ids = value.map(panel => panel?.id);
      if (new Set(ids).size !== ids.length) return "No puedes repetir identificadores de panel.";
      for (const panel of value) {
        const panelError = validateRolePanel(panel);
        if (panelError) return panelError;
      }
    }
  }

  if (input.presentation_enabled === true) {
    const channelId = input.presentation_channel_id;
    if (typeof channelId !== "string" || !/^\d{17,20}$/.test(channelId)) {
      return "Para activar las presentaciones, introduce un ID de canal de Discord válido.";
    }
  }

  if (input.rules_enabled === true) {
    const channelId = input.rules_channel_id;
    if (typeof channelId !== "string" || !/^\d{17,20}$/.test(channelId)) {
      return "Para activar las normas, selecciona un canal de Discord válido.";
    }
  }
  if (input.guide_enabled === true) {
    const channelId = input.guide_channel_id;
    if (typeof channelId !== "string" || !/^\d{17,20}$/.test(channelId)) {
      return "Para activar la guía, selecciona un canal de Discord válido.";
    }
  }

  if (input.daily_questions_frequency !== undefined && !["daily", "weekly"].includes(input.daily_questions_frequency)) return "La frecuencia debe ser diaria o semanal.";
  if (input.daily_questions_time !== undefined && (typeof input.daily_questions_time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.daily_questions_time))) return "La hora debe tener formato HH:MM.";
  if (input.daily_questions_enabled === true && (typeof input.daily_questions_channel_id !== "string" || !/^\d{17,20}$/.test(input.daily_questions_channel_id))) return "Para activar las preguntas diarias, selecciona un canal válido.";

  return null;
}

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };

  // No guardes comprobaciones de permisos en KV: cada escritura consume
  // cuota diaria y puede bloquear la lectura del panel cuando se agota.
  // Consulta Discord directamente y conserva KV solo para la sesión y la configuración.
  const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
  const found = guilds.find((item) => item.id === guildId);
  if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
  const guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };

  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }

  return { session, guild };
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);

  let access;
  try {
    access = await authorizeGuild(request, env, guildId);
  } catch (error) {
    console.error("[COMMUNITY] Error verificando acceso a Discord:", error);
    const detail = error instanceof Error ? error.message : "Error desconocido";
    return json({ error: "No se pudieron verificar los permisos de Discord. Detalle: " + detail }, 502);
  }
  if (access.error) return access.error;
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  if (!raw) {
    return json({
      config: {
        enabled: false,
        welcome_enabled: false,
        welcome_channel_id: null,
        welcome_message: "¡Bienvenido/a {user} a {server}!", welcome_embed_title: "👋 ¡Bienvenido/a!", welcome_embed_description: "", welcome_embed_color: "#5865F2", welcome_embed_thumbnail_url: null,
        goodbye_enabled: false,
        goodbye_channel_id: null,
        goodbye_message: "¡{username} ha salido de {server}.", goodbye_embed_title: "💙 Hasta pronto", goodbye_embed_description: "", goodbye_embed_color: "#5865F2", goodbye_embed_thumbnail_url: null,
        autorole_enabled: false,
        autorole_role_ids: [],
        presentation_enabled: false,
        presentation_channel_id: null,
        presentation_prompt: "¡Demos la bienvenida a {username}! Cuando quieras, cuéntanos algo sobre ti.",
        presentation_questions: "¿Cómo te llamas?\n¿Qué juegos o aficiones tienes?\n¿Qué te gustaría encontrar en esta comunidad?",
        community_description: "", community_links: [], featured_channel_ids: [], announcements_enabled: false, announcements_channel_id: null, announcement_message: "", rules_enabled: false, rules_channel_id: null, rules_content: "", guide_enabled: false, guide_channel_id: null, guide_content: "", announcement_image_url: null, rules_image_url: null, guide_image_url: null, daily_questions_image_url: null, daily_questions_enabled: false, daily_questions_channel_id: null, daily_questions_frequency: "daily", daily_questions_time: "18:00", daily_questions_custom: ""
      },
      updatedAt: null
    });
  }

  try {
    return json(JSON.parse(raw));
  } catch {
    return json({ error: "La configuración guardada no es válida." }, 500);
  }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);

  let access;
  try {
    access = await authorizeGuild(request, env, guildId);
  } catch (error) {
    console.error("[COMMUNITY] Error verificando acceso a Discord:", error);
    const detail = error instanceof Error ? error.message : "Error desconocido";
    return json({ error: "No se pudieron verificar los permisos de Discord. Detalle: " + detail }, 502);
  }
  if (access.error) return access.error;
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "El cuerpo debe ser JSON válido." }, 400);
  }

  const validationError = validateConfig(body);
  if (validationError) return json({ error: validationError }, 400);

  const key = PREFIX + guildId;
  let current = {};
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) {
    try { current = JSON.parse(raw); } catch { current = {}; }
  }

  const config = {
    ...current.config,
    ...body,
    enabled: Boolean(body.welcome_enabled ?? current.config?.welcome_enabled) ||
      Boolean(body.goodbye_enabled ?? current.config?.goodbye_enabled) ||
      Boolean(body.autorole_enabled ?? current.config?.autorole_enabled) ||
      Boolean(body.presentation_enabled ?? current.config?.presentation_enabled) ||
      Boolean(body.announcements_enabled ?? current.config?.announcements_enabled) ||
      Boolean(body.rules_enabled ?? current.config?.rules_enabled) ||
      Boolean(body.guide_enabled ?? current.config?.guide_enabled) ||
      Boolean(body.daily_questions_enabled ?? current.config?.daily_questions_enabled)
  };
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved });
}
