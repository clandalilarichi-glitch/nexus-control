import { discordFetch, getSession, json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";

const OVERRIDE_PREFIX = "premium:override:";
const SUBSCRIPTION_PREFIX = "premium:subscription:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const TRIAL_DURATION_MS = 3 * 24 * 60 * 60 * 1000;

function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function canManageGuild(session, guildId) {
  const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
  return guilds.some((guild) => {
    if (guild.id !== guildId) return false;
    const permissions = BigInt(guild.permissions || "0");
    return guild.owner ||
      (permissions & ADMINISTRATOR) === ADMINISTRATOR ||
      (permissions & MANAGE_GUILD) === MANAGE_GUILD;
  });
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "Solicitud no válida." }, 403);
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord." }, 401);
  const storage = controlKv(env, "AUTH_SESSIONS");
  if (!storage) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "JSON no válido." }, 400);
  }

  const guildId = body?.guildId;
  if (typeof guildId !== "string" || !/^\d{17,20}$/.test(guildId)) {
    return json({ error: "Indica un servidor válido." }, 400);
  }

  try {
    if (!(await canManageGuild(session, guildId))) {
      return json({ error: "No puedes administrar este servidor." }, 403);
    }

    const subscriptionKey = SUBSCRIPTION_PREFIX + guildId;
    const permanentRaw = await storage.get(OVERRIDE_PREFIX + guildId);
    if (permanentRaw) {
      try {
        if (JSON.parse(permanentRaw)?.status === "premium_permanent") {
          return json({ error: "Este servidor ya tiene Premium permanente." }, 409);
        }
      } catch {
        // Ignore a malformed legacy override and allow a fresh subscription record.
      }
    }

    const existingRaw = await env.AUTH_SESSIONS.get(subscriptionKey);
    let existing = null;
    if (existingRaw) {
      try {
        existing = JSON.parse(existingRaw);
      } catch {
        return json({ error: "El registro de suscripción no es válido. Contacta con soporte." }, 409);
      }
    }

    if (existing?.trialUsed === true) {
      return json({ error: "Este servidor ya ha utilizado su prueba gratuita de 3 días." }, 409);
    }

    if (existing && ["premium_monthly", "premium_yearly"].includes(existing.status)) {
      const expiry = Date.parse(existing.expiresAt || "");
      if (Number.isFinite(expiry) && expiry > Date.now()) {
        return json({ error: "Este servidor ya tiene una suscripción activa." }, 409);
      }
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + TRIAL_DURATION_MS);
    const record = {
      guildId,
      status: "trial",
      trialUsed: true,
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      updatedAt: startedAt.toISOString(),
      updatedBy: session.user.id
    };

    await storage.put(subscriptionKey, JSON.stringify(record));
    return json({ success: true, ...record });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Discord API respondió")) {
      return json({ error: "No se pudieron verificar los permisos de Discord. Inténtalo de nuevo." }, 502);
    }
    return json({ error: "No se pudo activar la prueba gratuita." }, 502);
  }
}
