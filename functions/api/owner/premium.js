import { controlKv } from "../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../_lib/auth.js";

const PREFIX = "premium:override:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;

function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function requireOwner(request, env) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "Inicia sesión con Discord." }, 401) };
  if (!env.NEXUS_OWNER_DISCORD_ID || session.user?.id !== env.NEXUS_OWNER_DISCORD_ID) {
    return { response: json({ error: "No tienes permiso para gestionar el Premium permanente." }, 403) };
  }
  return { session };
}

async function manageableGuild(session, guildId) {
  const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
  return guilds.some((guild) => {
    if (guild.id !== guildId) return false;
    const permissions = BigInt(guild.permissions || "0");
    return guild.owner || (permissions & ADMINISTRATOR) === ADMINISTRATOR || (permissions & MANAGE_GUILD) === MANAGE_GUILD;
  });
}

export async function onRequestGet({ request, env }) {
  const auth = await requireOwner(request, env);
  if (auth.response) return auth.response;
  const guildId = new URL(request.url).searchParams.get("guildId");
  if (!guildId || !/^\d{17,20}$/.test(guildId)) return json({ error: "Indica un ID de servidor válido." }, 400);
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  try {
    if (!(await manageableGuild(auth.session, guildId))) return json({ error: "No puedes administrar este servidor." }, 403);
    const raw = await controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId);
    const record = raw ? JSON.parse(raw) : null;
    return json({ guildId, premiumPermanent: record?.status === "premium_permanent", updatedAt: record?.updatedAt || null });
  } catch {
    return json({ error: "No se pudo consultar el estado Premium." }, 502);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "Solicitud no válida." }, 403);
  const auth = await requireOwner(request, env);
  if (auth.response) return auth.response;
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  const guildId = body?.guildId;
  const enabled = body?.enabled;
  if (typeof guildId !== "string" || !/^\d{17,20}$/.test(guildId) || typeof enabled !== "boolean") {
    return json({ error: "Indica un servidor y un estado válidos." }, 400);
  }
  try {
    if (!(await manageableGuild(auth.session, guildId))) return json({ error: "No puedes administrar este servidor." }, 403);
    const key = PREFIX + guildId;
    if (enabled) {
      const record = { guildId, status: "premium_permanent", updatedAt: new Date().toISOString(), updatedBy: auth.session.user.id };
      await controlKv(env, "AUTH_SESSIONS").put(key, JSON.stringify(record));
      return json({ success: true, ...record });
    }
    await controlKv(env, "AUTH_SESSIONS").delete(key);
    return json({ success: true, guildId, status: "free", premiumPermanent: false });
  } catch {
    return json({ error: "No se pudo actualizar el estado Premium." }, 502);
  }
}
