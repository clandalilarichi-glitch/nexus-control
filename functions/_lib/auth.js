const SESSION_COOKIE = "nexus_session";
const STATE_COOKIE = "nexus_oauth_state";
const SESSION_TTL = 60 * 60 * 24 * 7;

function base64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmac(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

export async function signedValue(value, secret) {
  return `${value}.${base64Url(await hmac(value, secret))}`;
}

export async function verifySignedValue(signed, secret) {
  if (!signed || !secret) return null;
  const separator = signed.lastIndexOf(".");
  if (separator < 1) return null;
  const value = signed.slice(0, separator);
  let signature;
  try {
    signature = fromBase64Url(signed.slice(separator + 1));
  } catch {
    return null;
  }
  const expected = await hmac(value, secret);
  if (signature.length !== expected.length) return null;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) difference |= signature[index] ^ expected[index];
  return difference === 0 ? value : null;
}

// A browser may send duplicate cookies after a domain/path change.
// Skip malformed values instead of letting decodeURIComponent crash the Worker.
export function cookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  const prefix = `${name}=`;
  for (const part of header.split(";").map((value) => value.trim())) {
    if (!part.startsWith(prefix)) continue;
    try {
      return decodeURIComponent(part.slice(prefix.length));
    } catch {
      continue;
    }
  }
  return null;
}

export function setCookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearCookie(name) {
  return `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

export function randomToken(bytes = 32) {
  return base64Url(crypto.getRandomValues(new Uint8Array(bytes)));
}

export function validateEnvironment(env) {
  return ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET", "SESSION_SECRET", "AUTH_SESSIONS"]
    .filter((key) => !env[key]);
}

export async function getSession(request, env) {
  if (!env.SESSION_SECRET || !env.AUTH_SESSIONS) return null;
  const signedId = cookie(request, SESSION_COOKIE);
  const sessionId = await verifySignedValue(signedId, env.SESSION_SECRET);
  if (!sessionId) return null;

  // KV quota/provider failures must not become an opaque Cloudflare 1101 page.
  let raw;
  try {
    raw = await env.AUTH_SESSIONS.get(`session:${sessionId}`);
  } catch (error) {
    console.error("[AUTH_SESSION] No se pudo leer la sesión en KV:", error);
    throw new Error("AUTH_SESSION_STORE_UNAVAILABLE");
  }
  if (!raw) return null;

  try {
    const session = JSON.parse(raw);
    if (!session.expiresAt || session.expiresAt <= Date.now()) {
      try {
        await env.AUTH_SESSIONS.delete(`session:${sessionId}`);
      } catch (error) {
        console.warn("[AUTH_SESSION] No se pudo limpiar una sesión caducada:", error);
      }
      return null;
    }
    return { ...session, sessionId };
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error("[AUTH_SESSION] El registro de sesión en KV no contiene JSON válido.");
      return null;
    }
    throw error;
  }
}

export async function discordFetch(path, accessToken) {
  const request = () => fetch(`https://discord.com/api/v10${path}`, {
    headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "NEXUS-CONTROL/1.0" },
  });
  let response = await request();
  if (response.status === 429) {
    let retryAfter = Number(response.headers.get("Retry-After") || 0);
    if (!retryAfter) {
      const limited = await response.clone().json().catch(() => ({}));
      retryAfter = Number(limited.retry_after || 1);
    }
    const waitMs = Math.max(retryAfter * 1000, 250);
    if (Number.isFinite(waitMs) && waitMs <= 10000) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      response = await request();
    }
  }
  if (!response.ok) throw new Error(`Discord API respondió ${response.status}`);
  return response.json();
}

export { SESSION_COOKIE, STATE_COOKIE, SESSION_TTL };
