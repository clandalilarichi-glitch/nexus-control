import { neon } from "@neondatabase/serverless";

const SESSION_COOKIE = "nexus_session";
const STATE_COOKIE = "nexus_oauth_state";
const SESSION_TTL = 60 * 60 * 24 * 7;

export function neonStorageOnly(env) {
  return String(env.NEXUS_STORAGE_MODE || (env.NEON_DATABASE_URL ? "neon" : "")).toLowerCase() === "neon";
}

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
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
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
  try { signature = fromBase64Url(signed.slice(separator + 1)); } catch { return null; }
  const expected = await hmac(value, secret);
  if (signature.length !== expected.length) return null;
  let difference = 0;
  for (let i = 0; i < expected.length; i += 1) difference |= signature[i] ^ expected[i];
  return difference === 0 ? value : null;
}
export function cookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  const entries = header.split(";").map((part) => part.trim()).filter((part) => part.startsWith(`${name}=`));
  for (const entry of entries) {
    try { return decodeURIComponent(entry.slice(name.length + 1)); } catch { /* prueba la siguiente cookie */ }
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
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });
}
export function randomToken(bytes = 32) {
  return base64Url(crypto.getRandomValues(new Uint8Array(bytes)));
}
export function validateEnvironment(env) {
  const missing = ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET", "SESSION_SECRET"].filter((key) => !env[key]);
  if (!env.NEON_DATABASE_URL && (neonStorageOnly(env) || !env.AUTH_SESSIONS)) missing.push("NEON_DATABASE_URL");
  if (env.NEON_DATABASE_URL && !env.SESSION_ENCRYPTION_KEY) missing.push("SESSION_ENCRYPTION_KEY");
  return missing;
}
function neonSql(env) {
  if (!env.NEON_DATABASE_URL) return null;
  return neon(env.NEON_DATABASE_URL);
}
async function encryptionKey(secret) {
  if (!secret) throw new Error("Falta SESSION_ENCRYPTION_KEY.");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}
export async function encryptSessionTokens(tokens, secret) {
  const key = await encryptionKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(tokens)));
  return `${base64Url(iv)}.${base64Url(new Uint8Array(cipher))}`;
}
async function decryptSessionTokens(value, secret) {
  if (!value) return {};
  const [ivPart, cipherPart] = value.split(".");
  if (!ivPart || !cipherPart) throw new Error("Formato de sesión cifrada no válido.");
  const key = await encryptionKey(secret);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64Url(ivPart) }, key, fromBase64Url(cipherPart));
  return JSON.parse(new TextDecoder().decode(plain));
}
export async function saveSession(env, sessionId, session) {
  const expiresAt = new Date(session.expiresAt);
  if (env.NEON_DATABASE_URL) {
    const sql = neonSql(env);
    const accessEncrypted = await encryptSessionTokens({ token: session.accessToken }, env.SESSION_ENCRYPTION_KEY);
    const refreshEncrypted = session.refreshToken
      ? await encryptSessionTokens({ token: session.refreshToken }, env.SESSION_ENCRYPTION_KEY)
      : null;
    await sql`INSERT INTO control_oauth_sessions
      (session_id, discord_user_id, user_data, access_token_ciphertext, refresh_token_ciphertext, encryption_key_version, token_expires_at, expires_at)
      VALUES (${sessionId}, ${session.user.id}, ${JSON.stringify(session.user)}::jsonb, ${accessEncrypted}, ${refreshEncrypted}, 'v1', ${session.tokenExpiresAt ? new Date(session.tokenExpiresAt) : null}, ${expiresAt})
      ON CONFLICT (session_id) DO UPDATE SET
        discord_user_id = EXCLUDED.discord_user_id, user_data = EXCLUDED.user_data,
        access_token_ciphertext = EXCLUDED.access_token_ciphertext,
        refresh_token_ciphertext = EXCLUDED.refresh_token_ciphertext,
        encryption_key_version = EXCLUDED.encryption_key_version,
        token_expires_at = EXCLUDED.token_expires_at, expires_at = EXCLUDED.expires_at, updated_at = NOW()`;
    return "neon";
  }
  await env.AUTH_SESSIONS.put(`session:${sessionId}`, JSON.stringify(session), { expirationTtl: SESSION_TTL });
  return "kv";
}
async function readNeonSession(env, sessionId) {
  const sql = neonSql(env);
  const rows = await sql`SELECT session_id, discord_user_id, user_data, access_token_ciphertext, refresh_token_ciphertext, token_expires_at, expires_at
    FROM control_oauth_sessions WHERE session_id = ${sessionId} AND expires_at > NOW() LIMIT 1`;
  if (!rows.length) return null;
  const row = rows[0];
  const accessToken = await decryptSessionTokens(row.access_token_ciphertext, env.SESSION_ENCRYPTION_KEY);
  const refreshToken = await decryptSessionTokens(row.refresh_token_ciphertext, env.SESSION_ENCRYPTION_KEY);
  return {
    sessionId: row.session_id,
    user: typeof row.user_data === "string" ? JSON.parse(row.user_data) : row.user_data,
    accessToken: accessToken.token || null,
    refreshToken: refreshToken.token || null,
    tokenExpiresAt: row.token_expires_at ? new Date(row.token_expires_at).getTime() : 0,
    expiresAt: new Date(row.expires_at).getTime(),
  };
}
export async function deleteSession(env, sessionId) {
  if (env.NEON_DATABASE_URL) {
    const sql = neonSql(env);
    await sql`DELETE FROM control_oauth_sessions WHERE session_id = ${sessionId}`;
  }
  if (!neonStorageOnly(env) && env.AUTH_SESSIONS) {
    try { await env.AUTH_SESSIONS.delete(`session:${sessionId}`); } catch (error) {
      console.warn("[AUTH] No se pudo limpiar la sesión heredada de KV:", error instanceof Error ? error.message : "error");
    }
  }
}
export async function getSession(request, env) {
  if (!env.SESSION_SECRET) return null;
  const sessionId = await verifySignedValue(cookie(request, SESSION_COOKIE), env.SESSION_SECRET);
  if (!sessionId) return null;

  if (env.NEON_DATABASE_URL) {
    try {
      const session = await readNeonSession(env, sessionId);
      if (session) return session;
      if (String(env.NEXUS_STORAGE_MODE || "").toLowerCase() === "neon") return null;
    } catch (error) {
      console.error("[AUTH] No se pudo leer la sesión en Neon:", error instanceof Error ? error.message : "error");
      if (String(env.NEXUS_STORAGE_MODE || "").toLowerCase() === "neon") throw error;
    }
  }
  if (String(env.NEXUS_STORAGE_MODE || "").toLowerCase() === "neon" || !env.AUTH_SESSIONS) return null;
  try {
    const raw = await env.AUTH_SESSIONS.get(`session:${sessionId}`);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session.expiresAt || session.expiresAt <= Date.now()) {
      await env.AUTH_SESSIONS.delete(`session:${sessionId}`).catch(() => {});
      return null;
    }
    return { ...session, sessionId };
  } catch (error) {
    console.error("[AUTH] No se pudo consultar la sesión en KV:", error instanceof Error ? error.message : "error");
    return null;
  }
}
export async function discordFetch(path, accessToken) {
  const request = () => fetch(`https://discord.com/api/v10${path}`, {
    headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "NEXUS-CONTROL/1.0" },
  });
  let response = await request();
  if (response.status === 429) {
    let retryAfter = Number(response.headers.get("Retry-After") || 0);
    if (!retryAfter) retryAfter = Number((await response.clone().json().catch(() => ({}))).retry_after || 1);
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
