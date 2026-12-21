export function paypalApiBase(env) {
  return String(env.PAYPAL_MODE || "sandbox").toLowerCase() === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

export async function paypalAccessToken(env) {
  const clientId = env.PAYPAL_CLIENT_ID;
  const clientSecret = env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("PayPal credentials are not configured.");

  const response = await fetch(paypalApiBase(env) + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(clientId + ":" + clientSecret),
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json"
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(10000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) {
    throw new Error("PayPal authentication failed with HTTP " + response.status + ".");
  }
  return payload.access_token;
}

export async function paypalRequest(env, path, options = {}) {
  const token = await paypalAccessToken(env);
  const headers = {
    Authorization: "Bearer " + token,
    Accept: "application/json"
  };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.requestId) headers["PayPal-Request-Id"] = options.requestId;

  const response = await fetch(paypalApiBase(env) + path, {
    method: options.method || "GET",
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    signal: AbortSignal.timeout(15000)
  });
  const raw = await response.text();
  let payload = null;
  if (raw) {
    try { payload = JSON.parse(raw); } catch { payload = null; }
  }
  if (!response.ok) {
    const detail = payload?.message || payload?.name || "PayPal request failed";
    throw new Error(detail + " (HTTP " + response.status + ").");
  }
  return payload;
}

export async function verifyPayPalWebhook(env, request, event) {
  if (!env.PAYPAL_WEBHOOK_ID) throw new Error("PAYPAL_WEBHOOK_ID is not configured.");
  const headers = request.headers;
  const verification = {
    auth_algo: headers.get("paypal-auth-algo"),
    cert_url: headers.get("paypal-cert-url"),
    transmission_id: headers.get("paypal-transmission-id"),
    transmission_sig: headers.get("paypal-transmission-sig"),
    transmission_time: headers.get("paypal-transmission-time"),
    webhook_id: env.PAYPAL_WEBHOOK_ID,
    webhook_event: event
  };
  if (Object.entries(verification).some(([key, value]) => key !== "webhook_event" && !value)) {
    return false;
  }
  const result = await paypalRequest(env, "/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: verification
  });
  return result?.verification_status === "SUCCESS";
}
