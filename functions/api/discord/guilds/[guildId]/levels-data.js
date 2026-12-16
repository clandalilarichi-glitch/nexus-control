import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

async function authorize(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord." }, 401) };
  const key = `levels:permission:${session.sessionId}:${guildId}`;
  let guild = null;
  const cached = await env.AUTH_SESSIONS.get(key);
  if (cached) { try { guild = JSON.parse(cached); } catch {} }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await env.AUTH_SESSIONS.put(key, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD)
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  return { session };
}

export async function onRequestPost({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorize(request, env, guildId);
  if (access.error) return access.error;
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  const kind = body?.kind;
  if (!["members", "member", "history"].includes(kind)) return json({ error: "Consulta no válida." }, 400);
  const query = typeof body.query === "string" ? body.query.trim().slice(0, 80) : "";
  const userId = typeof body.userId === "string" ? body.userId : "";
  if (kind === "members" && query.length < 2) return json({ error: "Escribe al menos 2 caracteres." }, 400);
  if ((kind === "member" || kind === "history") && !/^\d{17,20}$/.test(userId)) return json({ error: "Selecciona un miembro válido." }, 400);
  const requestId = crypto.randomUUID();
  const record = { requestId, guildId, kind, query, userId, status: "pending", createdAt: new Date().toISOString() };
  await env.AUTH_SESSIONS.put(`levels:data:${guildId}:${requestId}`, JSON.stringify(record), { expirationTtl: 300 });
  return json({ requestId, status: "pending" }, 202);
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorize(request, env, guildId);
  if (access.error) return access.error;
  const id = new URL(request.url).searchParams.get("requestId") || "";
  if (!/^[a-f0-9-]{36}$/i.test(id)) return json({ error: "Solicitud no válida." }, 400);
  const raw = await env.AUTH_SESSIONS.get(`levels:data:${guildId}:${id}`);
  if (!raw) return json({ error: "La consulta ha caducado." }, 404);
  const record = JSON.parse(raw);
  return json({ status: record.status, result: record.result || null, error: record.error || null });
}
