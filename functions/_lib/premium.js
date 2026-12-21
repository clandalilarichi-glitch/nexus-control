import { discordFetch } from "./auth.js";

export function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function isValidGuildId(value) {
  return typeof value === "string" && /^\d{17,20}$/.test(value);
}

export async function canManageGuild(session, guildId) {
  const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
  return guilds.some((guild) => {
    if (guild.id !== guildId) return false;
    const permissions = BigInt(guild.permissions || "0");
    return Boolean(guild.owner) ||
      (permissions & 0x8n) === 0x8n ||
      (permissions & 0x20n) === 0x20n;
  });
}
