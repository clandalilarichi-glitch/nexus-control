import { json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";
import { isValidGuildId } from "../../_lib/premium.js";
import { paypalRequest, verifyPayPalWebhook } from "../../_lib/paypal.js";

const SUBSCRIPTION_PREFIX = "premium:subscription:";
const PENDING_PREFIX = "premium:pending:";
const EVENT_PREFIX = "paypal:event:";

function parseRecord(raw) {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function onRequestPost({ request, env }) {
  if (!env.PAYPAL_WEBHOOK_ID || !env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
    return json({ error: "PayPal webhook is not configured." }, 503);
  }

  let event;
  try { event = await request.json(); }
  catch { return json({ error: "Invalid webhook JSON." }, 400); }
  if (!event?.id || typeof event.id !== "string" || !event.event_type) {
    return json({ error: "Invalid PayPal event." }, 400);
  }

  try {
    if (!(await verifyPayPalWebhook(env, request, event))) {
      return json({ error: "Invalid PayPal signature." }, 400);
    }

    const storage = controlKv(env, "AUTH_SESSIONS");
    if (!storage) return json({ error: "Storage unavailable." }, 503);
    const eventKey = EVENT_PREFIX + event.id;
    if (await storage.get(eventKey)) return json({ received: true, duplicate: true });

    const type = event.event_type;
    const resource = event.resource || {};
    // PAYMENT.SALE events use resource.id for the sale itself; the linked
    // subscription ID is billing_agreement_id. Subscription lifecycle events
    // use resource.id as the subscription ID.
    const subscriptionId = resource.billing_agreement_id ||
      resource.subscription_id ||
      (type.startsWith("BILLING.SUBSCRIPTION.") ? resource.id : null);
    if (!subscriptionId) {
      await storage.put(eventKey, "processed", { expirationTtl: 90 * 24 * 60 * 60 });
      return json({ received: true, ignored: true });
    }

    let details = resource;
    if (!details.custom_id || !details.plan_id || !details.billing_info?.next_billing_time) {
      details = await paypalRequest(env, "/v1/billing/subscriptions/" + encodeURIComponent(subscriptionId));
    }

    const pending = parseRecord(await storage.get(PENDING_PREFIX + subscriptionId));
    const guildId = details.custom_id || resource.custom_id || pending?.guildId;
    const planId = details.plan_id || resource.plan_id || pending?.planId;
    if (!isValidGuildId(guildId)) {
      await storage.put(eventKey, "processed", { expirationTtl: 90 * 24 * 60 * 60 });
      return json({ received: true, ignored: true });
    }

    let status = null;
    if (type === "BILLING.SUBSCRIPTION.CANCELLED") status = "cancelled";
    else if (type === "BILLING.SUBSCRIPTION.EXPIRED") status = "expired";
    else if (
      type === "BILLING.SUBSCRIPTION.SUSPENDED" ||
      type === "BILLING.SUBSCRIPTION.PAYMENT.FAILED" ||
      type === "PAYMENT.SALE.REFUNDED" ||
      type === "PAYMENT.SALE.REVERSED"
    ) status = "suspended";
    else if (
      type === "BILLING.SUBSCRIPTION.ACTIVATED" ||
      type === "BILLING.SUBSCRIPTION.UPDATED" ||
      type === "PAYMENT.SALE.COMPLETED"
    ) {
      if (details.status === "ACTIVE") {
        if (planId === env.PAYPAL_PLAN_MONTHLY_ID) status = "premium_monthly";
        else if (planId === env.PAYPAL_PLAN_YEARLY_ID) status = "premium_yearly";
      }
    }

    if (status) {
      const key = SUBSCRIPTION_PREFIX + guildId;
      const previous = parseRecord(await storage.get(key));
      const expiresAt = status.startsWith("premium_")
        ? details.billing_info?.next_billing_time || resource.billing_info?.next_billing_time
        : new Date().toISOString();
      if (status.startsWith("premium_") && !expiresAt) {
        throw new Error("PayPal subscription response is missing next_billing_time.");
      }
      const now = new Date().toISOString();
      await storage.put(key, JSON.stringify({
        guildId,
        status,
        provider: "paypal",
        subscriptionId,
        planId,
        expiresAt,
        trialUsed: previous?.trialUsed === true || status === "trial",
        startedAt: previous?.startedAt || details.start_time || now,
        updatedAt: now,
        payerId: details.subscriber?.payer_id || null
      }));
    }

    await storage.put(eventKey, "processed", { expirationTtl: 90 * 24 * 60 * 60 });
    return json({ received: true, processed: Boolean(status) });
  } catch (error) {
    console.error("[PREMIUM] PayPal webhook processing failed:", error instanceof Error ? error.message : "error");
    return json({ error: "Webhook processing failed." }, 500);
  }
}
