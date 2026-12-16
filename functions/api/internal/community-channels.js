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
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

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
          ![0, 5].includes(channel.type) || seen.has(channel.id)) continue;
      seen.add(channel.id);
      channels.push({
        id: channel.id,
        name: channel.name.slice(0, 100),
        type: channel.type,
        position: Number.isFinite(channel.position) ? channel.position : 0
      });
    }
    // Do not erase a previously valid channel list during a partial/empty sync.
    if (channels.length === 0) continue;

    channels.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
    // Keep the latest known channel list available indefinitely. The bot refreshes
    // this record periodically; a temporary sync failure must not make selectors fail.
    await env.AUTH_SESSIONS.put(PREFIX + guild.guildId, JSON.stringify({
      guildId: guild.guildId,
      channels,
      updatedAt: new Date().toISOString()
    }));
    saved += 1;
  }

  return json({ success: true, guildsUpdated: saved });
}
