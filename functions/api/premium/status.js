import { getSession, json } from "../../_lib/auth.js";
import { controlKv } from "../../_lib/control-kv.js";
import { canManageGuild, isValidGuildId } from "../../_lib/premium.js";

const OVERRIDE_PREFIX = "premium:override:";
const SUBSCRIPTION_PREFIX = "premium:subscription:";

function parseRecord(raw) {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord." }, 401);
  const guildId = new URL(request.url).searchParams.get("guildId");
  if (!isValidGuildId(guildId)) return json({ error: "Indica un servidor válido." }, 400);

  const storage = controlKv(env, "AUTH_SESSIONS");
  if (!storage) return json({ error: "Almacenamiento no disponible." }, 503);

  try {
    if (!(await canManageGuild(session, guildId))) {
      return json({ error: "No puedes administrar este servidor." }, 403);
    }

    const permanent = parseRecord(await storage.get(OVERRIDE_PREFIX + guildId));
    if (permanent?.status === "premium_permanent") {
      return json({ status: "premium_permanent", expiresAt: null, trialUsed: true, cancelable: false });
    }

    const record = parseRecord(await storage.get(SUBSCRIPTION_PREFIX + guildId));
    const expiry = Date.parse(record?.expiresAt || "");
    const active = record && (
      record.status === "premium_permanent" ||
      (["trial", "premium_monthly", "premium_yearly"].includes(record.status) &&
        Number.isFinite(expiry) && expiry > Date.now())
    );
    return json({
      status: active ? record.status : "free",
      expiresAt: active ? record.expiresAt || null : null,
      trialUsed: record?.trialUsed === true,
      cancelable: Boolean(active && ["premium_monthly", "premium_yearly"].includes(record.status) && record.provider === "paypal"),
      checkoutAvailable: Boolean(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET && env.PAYPAL_PLAN_MONTHLY_ID && env.PAYPAL_PLAN_YEARLY_ID && env.PAYPAL_WEBHOOK_ID),
      provider: active ? record.provider || null : null
    });
  } catch (error) {
    console.error("[PREMIUM] No se pudo consultar el estado:", error instanceof Error ? error.message : "error");
    return json({ error: "No se pudo consultar el estado de Premium." }, 502);
  }
}
