import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "api:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const PERMANENT_PREMIUM_GUILD_IDS = new Set([
  "1557156491130175500",
  "1580645905869054167",
  "1575161563474694184"
]);
const FREE_EVENTS = new Set(["member.join", "member.leave"]);
const ALL_EVENTS = new Set([
  "member.join", "member.leave", "message.delete", "message.update",
  "channel.create", "channel.delete", "role.create", "role.delete"
]);
const DEFAULT_CONFIG = { webhooks: [] };

function base64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function encryptSecret(secret, masterSecret) {
  const encoder = new TextEncoder();
  const keyBytes = await crypto.subtle.digest("SHA-256", encoder.encode("NEXUS_API_WEBHOOK_SECRET:v1:" + masterSecret));
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(secret)));
  return `v1.${base64Url(iv)}.${base64Url(encrypted)}`;
}

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const key = `api:permission:${session.sessionId}:${guildId}`;
  let guild = null;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  }
  return { session };
}

async function hasPremium(env, guildId) {
  if (PERMANENT_PREMIUM_GUILD_IDS.has(guildId)) return true;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(`premium:override:${guildId}`);
  if (!raw) return false;
  try { return JSON.parse(raw)?.status === "premium_permanent"; }
  catch { return false; }
}

function isSafeHttpsUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return false;
    if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return false;
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(":")) return false;
    if (!host.includes(".") || host.startsWith(".") || host.endsWith(".")) return false;
    return true;
  } catch { return false; }
}

function publicWebhook(webhook) {
  return {
    id: webhook.id,
    name: webhook.name,
    url: webhook.url,
    enabled: webhook.enabled,
    events: webhook.events,
    secretConfigured: Boolean(webhook.secretEncrypted)
  };
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const premium = await hasPremium(env, guildId);
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  if (!raw) return json({ guildId, config: DEFAULT_CONFIG, updatedAt: null, isPremium: premium, limits: { webhooks: premium ? 10 : 1 } });
  try {
    const saved = JSON.parse(raw);
    const webhooks = Array.isArray(saved.config?.webhooks) ? saved.config.webhooks.map(publicWebhook) : [];
    return json({ guildId, config: { webhooks }, updatedAt: saved.updatedAt || null, isPremium: premium, limits: { webhooks: premium ? 10 : 1 } });
  } catch {
    return json({ error: "La configuración API guardada no es válida." }, 500);
  }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  if (!env.BOT_STATS_SECRET) return json({ error: "La integración segura con NEXUS BOT no está configurada." }, 503);
  const premium = await hasPremium(env, guildId);
  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > 32768) return json({ error: "La configuración supera el tamaño permitido." }, 413);
  let body;
  try { body = await request.json(); }
  catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || !Array.isArray(body.webhooks)) {
    return json({ error: "Debes enviar una lista de webhooks válida." }, 400);
  }
  const maximum = premium ? 10 : 1;
  if (body.webhooks.length > maximum) return json({ error: `Tu plan permite hasta ${maximum} webhook(s).` }, 400);
  const key = PREFIX + guildId;
  let previous = { config: DEFAULT_CONFIG };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) { try { previous = JSON.parse(raw); } catch { previous = { config: DEFAULT_CONFIG }; } }
  const oldById = new Map((previous.config?.webhooks || []).map(item => [item.id, item]));
  const seen = new Set();
  const normalized = [];
  for (const item of body.webhooks) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return json({ error: "Hay un webhook con formato incorrecto." }, 400);
    const id = String(item.id || "");
    const name = String(item.name || "").trim();
    if (!/^[a-zA-Z0-9-]{8,64}$/.test(id) || seen.has(id)) return json({ error: "El identificador de un webhook no es válido o está duplicado." }, 400);
    seen.add(id);
    if (name.length < 2 || name.length > 60) return json({ error: "El nombre debe tener entre 2 y 60 caracteres." }, 400);
    if (!isSafeHttpsUrl(item.url)) return json({ error: "Cada destino debe ser una URL HTTPS pública, sin credenciales ni puertos alternativos." }, 400);
    if (typeof item.enabled !== "boolean") return json({ error: "El estado enabled debe ser booleano." }, 400);
    if (!Array.isArray(item.events) || item.events.length < 1 || item.events.length > ALL_EVENTS.size) return json({ error: "Selecciona al menos un evento válido." }, 400);
    const events = [...new Set(item.events)];
    if (events.some(event => !ALL_EVENTS.has(event))) return json({ error: "La lista contiene eventos no admitidos." }, 400);
    if (!premium && events.some(event => !FREE_EVENTS.has(event))) return json({ error: "Ese evento requiere NEXUS BOT PREMIUM." }, 403);
    const old = oldById.get(id);
    let secretEncrypted = old?.secretEncrypted || "";
    const suppliedSecret = typeof item.secret === "string" ? item.secret.trim() : "";
    if (suppliedSecret) {
      if (suppliedSecret.length < 32 || suppliedSecret.length > 256) return json({ error: "El secreto debe tener entre 32 y 256 caracteres." }, 400);
      secretEncrypted = await encryptSecret(suppliedSecret, env.BOT_STATS_SECRET);
    }
    if (!secretEncrypted) return json({ error: "Genera un secreto para cada webhook nuevo." }, 400);
    normalized.push({ id, name, url: item.url, enabled: item.enabled, events, secretEncrypted });
  }
  const saved = { guildId, config: { webhooks: normalized }, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({
    success: true,
    guildId,
    config: { webhooks: normalized.map(publicWebhook) },
    updatedAt: saved.updatedAt,
    isPremium: premium,
    limits: { webhooks: maximum }
  });
}
