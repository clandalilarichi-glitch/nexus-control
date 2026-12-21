import { neon } from "@neondatabase/serverless";
import { json } from "../../_lib/auth.js";

const allowedPath = (value) => {
  if (typeof value !== "string" || value.length > 180) return null;
  const path = value.split("?")[0].split("#")[0];
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (/\.(?:js|css|png|jpe?g|gif|svg|ico|woff2?)$/i.test(path)) return null;
  if (/^\/(?:api|assets)(?:\/|$)/i.test(path)) return null;
  return path;
};

async function hashVisitor(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function onRequestPost({ request, env }) {
  if (!env.NEON_DATABASE_URL) return json({ error: "Neon database is not configured." }, 503);
  const origin = request.headers.get("Origin");
  const requestUrl = new URL(request.url);
  if (origin && new URL(origin).origin !== requestUrl.origin) return json({ error: "Invalid origin." }, 403);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 1200) return json({ error: "Payload too large." }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: "Invalid JSON." }, 400); }

  const pagePath = allowedPath(body?.path);
  const visitorId = typeof body?.visitorId === "string" && /^[a-f0-9-]{32,40}$/i.test(body.visitorId) ? body.visitorId : null;
  if (!pagePath || !visitorId) return json({ error: "Invalid analytics event." }, 400);

  const userAgent = (request.headers.get("User-Agent") || "").slice(0, 500);
  const deviceType = /tablet|ipad/i.test(userAgent) ? "tablet" : /mobile|android|iphone/i.test(userAgent) ? "mobile" : "desktop";
  const country = (request.headers.get("CF-IPCountry") || "").toUpperCase();
  const countryCode = /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null;
  let referrerHost = null;
  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      const host = new URL(referer).hostname.toLowerCase();
      if (host && host !== requestUrl.hostname) referrerHost = host.slice(0, 120);
    } catch {}
  }

  try {
    const sql = neon(env.NEON_DATABASE_URL);
    const visitorHash = await hashVisitor(visitorId);
    const eventDate = new Date().toISOString().slice(0, 10);
    await sql`INSERT INTO control_web_analytics_events
      (event_date, page_path, referrer_host, device_type, country_code, visitor_hash)
      VALUES (${eventDate}, ${pagePath}, ${referrerHost}, ${deviceType}, ${countryCode}, ${visitorHash})`;
    return json({ recorded: true }, 202);
  } catch (error) {
    console.error("[NEXUS WEB ANALYTICS] Event insert failed:", error?.message || error);
    return json({ error: "Could not record analytics event." }, 503);
  }
}
