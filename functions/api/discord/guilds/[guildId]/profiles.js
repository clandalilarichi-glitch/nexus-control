import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";
const PREFIX = "profiles:config:";
const DEFAULT_CONFIG = { enabled: false, reputation_enabled: true };
const ADMINISTRATOR = 0x8n, MANAGE_GUILD = 0x20n;
async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord para continuar." }, 401);
  const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
  const guild = guilds.find(item => item.id === guildId);
  if (!guild) return json({ error: "No tienes acceso a este servidor." }, 403);
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) return json({ error: "Necesitas permisos para gestionar el servidor." }, 403);
  return null;
}
export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const denied = await authorize(request, env, guildId); if (denied) return denied;
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  let saved = {}; if (raw) { try { saved = JSON.parse(raw); } catch { return json({ error: "La configuración guardada no es válida." }, 500); } }
  return json({ config: { ...DEFAULT_CONFIG, ...(saved.config || {}) } });
}
export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const denied = await authorize(request, env, guildId); if (denied) return denied;
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  let body; try { body = await request.json(); } catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some(key => !Object.hasOwn(DEFAULT_CONFIG, key)) || typeof body.enabled !== "boolean" || (body.reputation_enabled !== undefined && typeof body.reputation_enabled !== "boolean")) return json({ error: "La configuración de Perfiles y reputación no es válida." }, 400);
  const key = PREFIX + guildId; const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  let current = {}; if (raw) { try { current = JSON.parse(raw); } catch { return json({ error: "La configuración guardada no es válida." }, 500); } }
  const config = { ...DEFAULT_CONFIG, ...(current.config || {}), ...body };
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, config, updatedAt: saved.updatedAt });
}
