import { clearCookie, json, randomToken, setCookie, signedValue, validateEnvironment, STATE_COOKIE } from "../../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const missing = validateEnvironment(env);
  if (missing.length) return json({ error: "La autenticación aún no está configurada en Cloudflare.", missing }, 503);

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
}
