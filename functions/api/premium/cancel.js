import { getSession, json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";
import { canManageGuild, isSameOrigin, isValidGuildId } from "../../_lib/premium.js";
import { paypalRequest } from "../../_lib/paypal.js";

const SUBSCRIPTION_PREFIX = "premium:subscription:";

function parseRecord(raw) {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "Solicitud no válida." }, 403);
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord." }, 401);
  const storage = controlKv(env, "AUTH_SESSIONS");
  if (!storage) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "JSON no válido." }, 400); }
  const guildId = body?.guildId;
  if (!isValidGuildId(guildId)) return json({ error: "Indica un servidor válido." }, 400);

  try {
    if (!(await canManageGuild(session, guildId))) {
      return json({ error: "No puedes administrar este servidor." }, 403);
    }
    const key = SUBSCRIPTION_PREFIX + guildId;
    const record = parseRecord(await storage.get(key));
    if (
      !record ||
      record.provider !== "paypal" ||
      !record.subscriptionId ||
      !["premium_monthly", "premium_yearly"].includes(record.status)
    ) {
      return json({ error: "No hay una suscripción PayPal activa que cancelar." }, 409);
    }

    await paypalRequest(env, "/v1/billing/subscriptions/" + encodeURIComponent(record.subscriptionId) + "/cancel", {
      method: "POST",
      body: { reason: "Cancellation requested by a NEXUS BOT server administrator." }
    });

    const now = new Date().toISOString();
    await storage.put(key, JSON.stringify({
      ...record,
      status: "cancelled",
      expiresAt: now,
      cancelledAt: now,
      updatedAt: now
    }));
    return json({ success: true, status: "cancelled" });
  } catch (error) {
    console.error("[PREMIUM] No se pudo cancelar PayPal:", error instanceof Error ? error.message : "error");
    if (error instanceof Error && error.message.startsWith("Discord API respondió")) {
      return json({ error: "No se pudieron verificar los permisos de Discord." }, 502);
    }
    return json({ error: "No se pudo cancelar la suscripción. Inténtalo de nuevo." }, 502);
  }
}
