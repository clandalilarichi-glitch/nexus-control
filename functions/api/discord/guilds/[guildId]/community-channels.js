import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord para continuar." }, 401);

  try {
    // Comprueba los permisos directamente en Discord. No escribas esta caché en KV:
    // las escrituras innecesarias pueden agotar la cuota diaria del almacenamiento.
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find((item) => item.id === guildId);
    if (!found) return json({ error: "No tienes acceso a este servidor." }, 403);

    const guild = { owner: Boolean(found.owner), permissions: found.permissions || "0" };
    const permissions = BigInt(guild.permissions || "0");
    if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR &&
        (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
      return json({ error: "Necesitas permisos para gestionar el servidor." }, 403);
    }

    const raw = await controlKv(env, "AUTH_SESSIONS").get("community:channels:" + guildId);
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
