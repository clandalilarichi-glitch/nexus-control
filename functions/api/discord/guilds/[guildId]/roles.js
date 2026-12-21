import { controlKv } from "../../../../_lib/control-kv.js";
import { getSession, json } from "../../../../_lib/auth.js";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord para continuar." }, 401);
  try {
    const guilds = await fetch("https://discord.com/api/v10/users/@me/guilds", {
      headers: { Authorization: `Bearer ${session.accessToken}`, "User-Agent": "NEXUS-CONTROL/1.0" }
    }).then(async response => {
      if (!response.ok) throw new Error("Discord API respondió " + response.status);
      return response.json();
    });
    const found = guilds.find(item => item.id === guildId);
    if (!found) return json({ error: "No tienes acceso a este servidor." }, 403);
    const permissions = BigInt(found.permissions || "0");
    if (!found.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD) {
      return json({ error: "Necesitas permisos para gestionar el servidor." }, 403);
    }
    const raw = await controlKv(env, "AUTH_SESSIONS").get("community:channels:" + guildId);
    if (!raw) return json({ roles: [], updatedAt: null, pendingSync: true });
    const data = JSON.parse(raw);
    return json({ roles: Array.isArray(data.roles) ? data.roles : [], updatedAt: data.updatedAt || null });
  } catch (error) {
    console.error("[TICKETS ROLES] Error consultando roles:", error);
    return json({ error: "No se pudieron cargar los roles de Discord. Comprueba que NEXUS BOT esté conectado y sincronizado." }, 502);
  }
}
