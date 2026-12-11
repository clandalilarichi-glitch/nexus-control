import { discordFetch, getSession, json } from "../../_lib/auth.js";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord para continuar." }, 401);

  try {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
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
      }));
    return json({ guilds: manageable });
  } catch {
    return json({ error: "No se pudieron consultar tus servidores en Discord." }, 502);
  }
}
