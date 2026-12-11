
const COOKIE_NAME = "nexus.sid";
const SESSION_DURATION = 7 * 24 * 60 * 60;

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(value) {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded = base64.padEnd(
    Math.ceil(base64.length / 4) * 4,
    "="
  );

  const binary = atob(padded);

  return Uint8Array.from(
    binary,
    (character) => character.charCodeAt(0)
  );
}

async function getEncryptionKey(secret) {
  if (!secret) {
    throw new Error("Falta configurar SESSION_SECRET.");
  }

  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(secret)
  );

  return crypto.subtle.importKey(
    "raw",
    hash,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function readSession(request, env) {
  try {
    const cookieHeader = request.headers.get("Cookie") || "";

    const cookie = cookieHeader
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${COOKIE_NAME}=`));

    if (!cookie) return null;

    const value = cookie.substring(COOKIE_NAME.length + 1);
    const parts = value.split(".");

    if (parts.length !== 3 || parts[0] !== "v1") {
      return null;
    }

    const key = await getEncryptionKey(env.SESSION_SECRET);
    const iv = fromBase64Url(parts[1]);
    const encrypted = fromBase64Url(parts[2]);

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      encrypted
    );

    const session = JSON.parse(
      new TextDecoder().decode(decrypted)
    );

    if (
      !session.expiresAt ||
      session.expiresAt < Date.now()
    ) {
      return null;
    }

    return session;
  } catch (error) {
    console.error("Error leyendo sesión:", error.message);
    return null;
  }
}

export async function createSessionCookie(session, env, maxAge = SESSION_DURATION) {
  const key = await getEncryptionKey(env.SESSION_SECRET);

  const iv = crypto.getRandomValues(new Uint8Array(12));

  const payload = {
    ...session,
    expiresAt: Date.now() + maxAge * 1000,
  };

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(JSON.stringify(payload))
  );

  const value = [
    "v1",
    toBase64Url(iv),
    toBase64Url(new Uint8Array(encrypted)),
  ].join(".");

  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
