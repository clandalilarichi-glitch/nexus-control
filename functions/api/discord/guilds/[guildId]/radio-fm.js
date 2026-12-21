import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "radio-fm:config:";
const DEFAULT_CONFIG = {
  enabled: false,
  alwaysOn: false,
  stations: []
};
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `audio:permission:${session.sessionId}:${guildId}`;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  let guild = null;
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD)
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  return { session, guild };
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  for (const key of Object.keys(config)) if (!Object.hasOwn(DEFAULT_CONFIG, key)) return "Campo no permitido: " + key;
  return ((config) => {
  if ("enabled" in config && typeof config.enabled !== "boolean") return "enabled debe ser booleano.";
  if ("alwaysOn" in config && typeof config.alwaysOn !== "boolean") return "alwaysOn debe ser booleano.";
  if ("stations" in config) {
    if (!Array.isArray(config.stations) || config.stations.length > 100) return "Puedes guardar hasta 100 emisoras.";
    const names = new Set();
    for (const station of config.stations) {
      if (!station || typeof station.name !== "string" || !station.name.trim() || station.name.length > 80) return "Cada emisora necesita un nombre de hasta 80 caracteres.";
      if (typeof station.url !== "string" || station.url.length > 500) return "La URL de la emisora no es válida.";
      let url; try { url = new URL(station.url); } catch { return "La URL de la emisora no es válida."; }
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "Las emisoras deben usar URLs HTTP/HTTPS públicas sin credenciales.";
      const key = station.name.trim().toLowerCase();
      if (names.has(key)) return "No puedes repetir el nombre de una emisora.";
      names.add(key);
    }
  }
  return null;
})(config);
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
  if (!raw) return json({ config: DEFAULT_CONFIG, updatedAt: null });
  try { return json(JSON.parse(raw)); } catch { return json({ error: "La configuración guardada no es válida." }, 500); }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  let body;
  try { body = await request.json(); } catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const error = validate(body);
  if (error) return json({ error }, 400);
  const key = PREFIX + guildId;
  let current = { config: DEFAULT_CONFIG };
  const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
  if (raw) { try { current = JSON.parse(raw); } catch { current = { config: DEFAULT_CONFIG }; } }
  const config = { ...DEFAULT_CONFIG, ...(current.config || {}), ...body };
  const saved = { guildId, config, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(saved));
  return json({ success: true, ...saved });
}
