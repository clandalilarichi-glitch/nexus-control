import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";

const PREFIX = "community:channels:";

async function safeEqual(left, right) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right))
  ]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let difference = 0;
  for (let index = 0; index < x.length; index += 1) difference |= x[index] ^ y[index];
  return difference === 0;
}

export async function onRequestPost({ request, env }) {
  const secret = env.BOT_STATS_SECRET;
  if (!secret) return json({ error: "La integración del bot no está configurada." }, 503);

  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || !(await safeEqual(supplied, secret))) {
    return json({ error: "No autorizado." }, 401);
  }
  if (!env.NEON_DATABASE_URL && !env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "El cuerpo debe ser JSON válido." }, 400);
  }
  if (!Array.isArray(body?.guilds) || body.guilds.length > 2000) {
    return json({ error: "La lista de servidores no es válida." }, 400);
  }

  let saved = 0;
  for (const guild of body.guilds) {
    if (!/^\d{17,20}$/.test(guild?.guildId || "") || !Array.isArray(guild.channels) || guild.channels.length > 500) continue;
    const channels = [];
    const seen = new Set();
    for (const channel of guild.channels) {
      if (!/^\d{17,20}$/.test(channel?.id || "") || typeof channel.name !== "string" ||
          ![0, 4, 5].includes(channel.type) || seen.has(channel.id)) continue;
      seen.add(channel.id);
      channels.push({
        id: channel.id,
        name: channel.name.slice(0, 100),
        type: channel.type,
        position: Number.isFinite(channel.position) ? channel.position : 0
      });
    }
    const roles = [];
    const seenRoles = new Set();
    for (const role of guild.roles || []) {
      if (!/^\d{17,20}$/.test(role?.id || "") || typeof role.name !== "string" || seenRoles.has(role.id)) continue;
      seenRoles.add(role.id);
      roles.push({ id: role.id, name: role.name.slice(0, 100), position: Number.isFinite(role.position) ? role.position : 0 });
    }
    // Do not erase previously valid data during a partial/empty sync.
    if (channels.length === 0 && roles.length === 0) continue;

    channels.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
    roles.sort((a, b) => b.position - a.position || a.name.localeCompare(b.name));
    // Channel selectors only need a KV write when the actual channel data changes.
    // The bot polls every minute; rewriting identical data would exhaust the daily KV
    // write quota without providing any benefit.
    const key = PREFIX + guild.guildId;
    const nextChannels = JSON.stringify(channels);
    const nextRoles = JSON.stringify(roles);
    const previousRaw = await controlKv(env, "AUTH_SESSIONS").get(key);
    let unchanged = false;
    if (previousRaw) {
      try {
        const previous = JSON.parse(previousRaw);
        unchanged = JSON.stringify(previous.channels || []) === nextChannels && JSON.stringify(previous.roles || []) === nextRoles;
      } catch {
        unchanged = false;
      }
    }
    if (unchanged) continue;

    await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify({
      guildId: guild.guildId,
      channels,
      roles,
      updatedAt: new Date().toISOString()
    }));
    saved += 1;
  }

  return json({ success: true, guildsUpdated: saved });
}
