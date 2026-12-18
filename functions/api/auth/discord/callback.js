import { clearCookie, json, randomToken, setCookie, signedValue, verifySignedValue, SESSION_COOKIE, STATE_COOKIE, SESSION_TTL } from "../../../_lib/auth.js";

function readCookieValues(request, name) {
  const header = request.headers.get("Cookie") || "";
  return header.split(";").map((part) => part.trim()).filter((part) => part.startsWith(`${name}=`)).map((part) => {
    try {
      return decodeURIComponent(part.slice(name.length + 1));
    } catch {
      return "";
    }
  }).filter(Boolean);
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET || !env.SESSION_SECRET || !env.AUTH_SESSIONS) {
      return json({ error: "Falta configurar la autenticación en Cloudflare." }, 503, { "Set-Cookie": clearCookie(STATE_COOKIE) });
    }

    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const returnedState = url.searchParams.get("state");
    const stateCookies = readCookieValues(request, STATE_COOKIE);

    // Puede haber cookies antiguas con el mismo nombre tras cambios de dominio/ruta.
    // Comprueba todas y acepta únicamente la firma cuyo estado coincida con el de Discord.
    let verifiedState = null;
    for (const signedState of stateCookies) {
      const candidate = await verifySignedValue(signedState, env.SESSION_SECRET);
      if (candidate && returnedState && candidate === returnedState) {
        verifiedState = candidate;
        break;
      }
    }

    if (!code || !returnedState || !verifiedState) {
      const reason = !code
        ? "missing_code"
        : !returnedState
          ? "missing_state"
          : stateCookies.length === 0
            ? "missing_state_cookie"
            : "state_cookie_invalid_or_mismatched";

      console.warn("[OAUTH_CALLBACK] Validación de estado fallida:", {
        reason,
        hasCode: Boolean(code),
        hasReturnedState: Boolean(returnedState),
        stateCookieCount: stateCookies.length,
      });

      return json({
        error: "No se pudo validar el inicio de sesión de Discord.",
        reason,
        retry: "Vuelve a iniciar sesión desde https://nexus-control-eot.pages.dev",
      }, 400, { "Set-Cookie": clearCookie(STATE_COOKIE) });
    }

    const redirectUri = (env.REDIRECT_URI || new URL("/api/auth/discord/callback", request.url).toString()).trim();
    const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });
    if (!tokenResponse.ok) {
      let discordError = {};
      try {
        discordError = await tokenResponse.json();
      } catch {
        discordError = {};
      }
      const errorCode = typeof discordError.error === "string" ? discordError.error : "unknown";
      console.error("[OAUTH_CALLBACK] Discord rechazó el intercambio del código:", {
        httpStatus: tokenResponse.status,
        error: errorCode,
      });
      return json({
        error: "Discord no aceptó el código de autorización.",
        oauth_error: errorCode,
        http_status: tokenResponse.status,
        retry: "Comprueba la configuración OAuth de la aplicación de Discord antes de volver a intentarlo.",
      }, 502, { "Set-Cookie": clearCookie(STATE_COOKIE) });
    }
    const tokens = await tokenResponse.json();

    const userResponse = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userResponse.ok) throw new Error("No se pudo obtener el perfil de Discord.");
    const user = await userResponse.json();

    const sessionId = randomToken(32);
    const expiresAt = Date.now() + Math.min(tokens.expires_in || 604800, SESSION_TTL) * 1000;
    await env.AUTH_SESSIONS.put(`session:${sessionId}`, JSON.stringify({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      tokenExpiresAt: Date.now() + (tokens.expires_in || 0) * 1000,
      expiresAt,
      user: { id: user.id, username: user.username, globalName: user.global_name || null, avatar: user.avatar || null },
    }), { expirationTtl: SESSION_TTL });

    const signedSession = await signedValue(sessionId, env.SESSION_SECRET);
    const headers = new Headers({ Location: new URL("/", request.url).toString(), "Cache-Control": "no-store" });
    headers.append("Set-Cookie", setCookie(SESSION_COOKIE, signedSession, SESSION_TTL));
    headers.append("Set-Cookie", clearCookie(STATE_COOKIE));
    return new Response(null, { status: 302, headers });
  } catch (error) {
    console.error("[OAUTH_CALLBACK] Error al completar OAuth:", error);
    return json({ error: error instanceof Error ? error.message : "Error al iniciar sesión." }, 502, { "Set-Cookie": clearCookie(STATE_COOKIE) });
  }
}
