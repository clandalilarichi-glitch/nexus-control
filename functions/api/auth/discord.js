
import { createSessionCookie } from "../../../lib/session.js";

export async function onRequestGet({ request, env }) {
  const { CLIENT_ID, DISCORD_CLIENT_SECRET, SESSION_SECRET } = env;

  if (!CLIENT_ID || !DISCORD_CLIENT_SECRET || !SESSION_SECRET) {
    return Response.json(
      {
        success: false,
        message: "Faltan variables de entorno de Discord o de sesión."
      },
      { status: 500 }
    );
  }

  try {
    const state = crypto.randomUUID();

    const redirectUri =
      env.REDIRECT_URI ||
      "https://nexus-bot-474.pages.dev/api/auth/discord/callback";

    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "identify guilds guilds.members.read",
      state
    });

    const cookie = await createSessionCookie(
      { oauthState: state },
      env,
      600
    );

    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://discord.com/oauth2/authorize?${params.toString()}`,
        "Set-Cookie": cookie,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("Error iniciando OAuth Discord:", error.message);

    return Response.json(
      {
        success: false,
        message: "No se pudo iniciar la autenticación con Discord."
      },
      { status: 500 }
    );
  }
}
