import { json, randomToken, setCookie, signedValue, validateEnvironment, STATE_COOKIE } from "../../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const missing = validateEnvironment(env);
    if (missing.length) {
      return json({ error: "La autenticación aún no está configurada en Cloudflare.", missing }, 503);
    }

    // El estado OAuth se firma y guarda en una cookie HttpOnly.
    // Así el inicio de sesión no depende de una escritura KV antes de redirigir a Discord.
    const state = randomToken(24);
    const signedState = await signedValue(state, env.SESSION_SECRET);
    const callback = (env.REDIRECT_URI || new URL("/api/auth/discord/callback", request.url).toString()).trim();
    const authorize = new URL("https://discord.com/oauth2/authorize");
    authorize.searchParams.set("client_id", env.DISCORD_CLIENT_ID);
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("redirect_uri", callback);
    authorize.searchParams.set("scope", "identify guilds");
    authorize.searchParams.set("state", state);

    return new Response(null, {
      status: 302,
      headers: {
        Location: authorize.toString(),
        "Cache-Control": "no-store",
        "Set-Cookie": setCookie(STATE_COOKIE, signedState, 600),
      },
    });
  } catch (error) {
    console.error("[OAUTH_LOGIN] No se pudo iniciar OAuth:", error);
    return json({
      error: "No se pudo iniciar la conexión con Discord.",
      detail: error instanceof Error ? error.message : "Error desconocido al iniciar OAuth",
    }, 500);
  }
}
