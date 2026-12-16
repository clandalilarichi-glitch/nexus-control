import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord para continuar." }, 401);

  try {
    const cacheKey = `community:permission:${session.sessionId}:${guildId}`;
    const cached = await env.AUTH_SESSIONS.get(cacheKey);
    let guild = null;
    if (cached) {
      try { guild = JSON.parse(cached); } catch { guild = null; }
    }
    if (!guild) {
      const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
      const found = guilds.find((item) => item.id === guildId);
      if (!found) return json({ error: "No tienes acceso a este servidor." }, 403);
      guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
      // Evita consultar /users/@me/guilds cada vez que se abre Comunidad.
      await env.AUTH_SESSIONS.put(cacheKey, JSON.stringify(guild), { expirationTtl: 600 });
    }

    const permissions = BigInt(guild.permissions || "0");
    if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR &&
        (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
      return json({ error: "Necesitas permisos para gestionar el servidor." }, 403);
    }

    const raw = await env.AUTH_SESSIONS.get("community:channels:" + guildId);
    if (!raw) return json({ channels: [], updatedAt: null, pendingSync: true });
    try {
      const data = JSON.parse(raw);
      return json({ channels: Array.isArray(data.channels) ? data.channels : [], updatedAt: data.updatedAt || null });
    } catch {
      return json({ error: "La lista de canales guardada no es válida." }, 500);
    }
  } catch (error) {
    console.error("[COMMUNITY CHANNELS] Error consultando canales:", error);
    return json({ error: "No se pudieron cargar los canales de Discord." }, 502);
  }
}
