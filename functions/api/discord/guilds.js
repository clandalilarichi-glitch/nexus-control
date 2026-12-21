import { discordFetch, getSession, json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord para continuar." }, 401);

  try {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const storage = controlKv(env, "AUTH_SESSIONS");
    const rawBotGuildIds = storage ? await storage.get("bot:installed-guild-ids") : null;
    let botGuildIds = null;
    if (rawBotGuildIds) {
      try {
        const parsed = JSON.parse(rawBotGuildIds);
        if (Array.isArray(parsed.guildIds) && Date.now() - Date.parse(parsed.updatedAt) <= 15 * 60 * 1000) {
          botGuildIds = new Set(parsed.guildIds.filter((id) => typeof id === "string"));
        }
      } catch { /* Treat stale or malformed presence data as unavailable. */ }
    }

    const manageable = guilds
      .filter((guild) => {
        const permissions = BigInt(guild.permissions || "0");
        return guild.owner || (permissions & ADMINISTRATOR) === ADMINISTRATOR || (permissions & MANAGE_GUILD) === MANAGE_GUILD;
      })
      .map((guild) => ({
        id: guild.id,
        name: guild.name,
        icon: guild.icon,
        owner: Boolean(guild.owner),
        hasBot: botGuildIds ? botGuildIds.has(guild.id) : null,
      }));
    return json({ guilds: manageable });
  } catch {
    return json({ error: "No se pudieron consultar tus servidores en Discord." }, 502);
  }
}
