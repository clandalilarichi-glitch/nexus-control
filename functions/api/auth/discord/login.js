import { json, randomToken, validateEnvironment } from "../../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const missing = validateEnvironment(env);
  if (missing.length) return json({ error: "La autenticación aún no está configurada en Cloudflare.", missing }, 503);

  const state = randomToken(24);
  try {
    await env.AUTH_SESSIONS.put(`oauth_state:${state}`, "1", { expirationTtl: 600 });
  } catch (error) {
    // Evita que un fallo temporal de KV provoque un Worker 1101 sin explicación.
    return json({
      error: "No se pudo preparar la sesión de Discord en Cloudflare.",
      detail: error instanceof Error ? error.message : "Error desconocido de KV",
    }, 503);
  }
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
    },
  });
}
