import { getSession, json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";
import { canManageGuild, isSameOrigin, isValidGuildId } from "../../_lib/premium.js";
import { paypalRequest } from "../../_lib/paypal.js";

const OVERRIDE_PREFIX = "premium:override:";
const SUBSCRIPTION_PREFIX = "premium:subscription:";
const PENDING_PREFIX = "premium:pending:";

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
  const plan = body?.plan;
  if (!isValidGuildId(guildId)) return json({ error: "Indica un servidor válido." }, 400);
  if (!["monthly", "yearly"].includes(plan)) return json({ error: "Selecciona un plan válido." }, 400);

  const planId = plan === "monthly" ? env.PAYPAL_PLAN_MONTHLY_ID : env.PAYPAL_PLAN_YEARLY_ID;
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET || !env.PAYPAL_WEBHOOK_ID || !planId) {
    return json({ error: "Los pagos de PayPal todavía no están configurados." }, 503);
  }

  try {
    if (!(await canManageGuild(session, guildId))) {
      return json({ error: "No puedes administrar este servidor." }, 403);
    }

    const permanent = parseRecord(await storage.get(OVERRIDE_PREFIX + guildId));
    if (permanent?.status === "premium_permanent") {
      return json({ error: "Este servidor ya tiene Premium permanente." }, 409);
    }

    const current = parseRecord(await storage.get(SUBSCRIPTION_PREFIX + guildId));
    const currentExpiry = Date.parse(current?.expiresAt || "");
    if (
      ["premium_monthly", "premium_yearly"].includes(current?.status) &&
      Number.isFinite(currentExpiry) &&
      currentExpiry > Date.now()
    ) {
      return json({ error: "Este servidor ya tiene una suscripción activa." }, 409);
    }

    const baseUrl = String(env.FRONTEND_URL || new URL(request.url).origin).replace(/\/+$/, "");
    const subscription = await paypalRequest(env, "/v1/billing/subscriptions", {
      method: "POST",
      requestId: crypto.randomUUID(),
      body: {
        plan_id: planId,
        custom_id: guildId,
        application_context: {
          brand_name: "NEXUS BOT",
          locale: "es-ES",
          shipping_preference: "NO_SHIPPING",
          user_action: "SUBSCRIBE_NOW",
          return_url: baseUrl + "/?premium=success&guildId=" + encodeURIComponent(guildId),
          cancel_url: baseUrl + "/?premium=cancelled&guildId=" + encodeURIComponent(guildId)
        }
      }
    });

    const approvalUrl = subscription?.links?.find((link) => link.rel === "approve")?.href;
    if (!subscription?.id || !approvalUrl) {
      throw new Error("PayPal no devolvió el enlace de aprobación.");
    }

    await storage.put(PENDING_PREFIX + subscription.id, JSON.stringify({
      guildId,
      plan,
      planId,
      subscriptionId: subscription.id,
      userId: session.user.id,
      createdAt: new Date().toISOString()
    }), { expirationTtl: 7 * 24 * 60 * 60 });

    return json({ success: true, approvalUrl, subscriptionId: subscription.id });
  } catch (error) {
    console.error("[PREMIUM] No se pudo crear la suscripción PayPal:", error instanceof Error ? error.message : "error");
    if (error instanceof Error && error.message.startsWith("Discord API respondió")) {
      return json({ error: "No se pudieron verificar los permisos de Discord." }, 502);
    }
    return json({ error: "No se pudo iniciar el pago con PayPal. Inténtalo de nuevo." }, 502);
  }
}
