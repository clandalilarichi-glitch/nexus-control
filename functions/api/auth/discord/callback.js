
import {
  readSession,
  createSessionCookie,
  clearSessionCookie
} from "../../../../lib/session.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const frontendUrl =
    env.FRONTEND_URL || "https://nexus-bot-474.pages.dev";

  if (oauthError) {
    return Response.redirect(frontendUrl, 302);
  }

  if (!code || !state) {
    return Response.json(
      {
        success: false,
        message: "La respuesta de Discord está incompleta."
      },
      { status: 400 }
    );
  }

  try {
    const previousSession = await readSession(request, env);

    if (
      !previousSession?.oauthState ||
      previousSession.oauthState !== state
    ) {
      return Response.json(
        {
          success: false,
          message: "La validación de seguridad ha fallado. Inténtalo de nuevo."
        },
        {
          status: 403,
          headers: {
            "Set-Cookie": clearSessionCookie()
          }
        }
      );
    }

    const redirectUri =
      env.REDIRECT_URI ||
      "https://nexus-bot-474.pages.dev/api/auth/discord/callback";

    const tokenResponse = await fetch(
      "https://discord.com/api/oauth2/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          client_id: env.CLIENT_ID,
          client_secret: env.DISCORD_CLIENT_SECRET,
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri
        })
      }
    );

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok || !tokens.access_token) {
      console.error("Error intercambiando el código OAuth:", tokens);

      return Response.json(
        {
          success: false,
          message: "Discord no pudo completar la autenticación."
        },
        { status: 502 }
      );
    }

    const userResponse = await fetch(
      "https://discord.com/api/users/@me",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`
        }
      }
    );

    if (!userResponse.ok) {
      throw new Error("No se pudo obtener el usuario de Discord.");
    }

    const discordUser = await userResponse.json();

    const user = {
      id: discordUser.id,
      username: discordUser.username,
      global_name: discordUser.global_name,
      discriminator: discordUser.discriminator,
      avatar: discordUser.avatar
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
        : null
    };

    const sessionCookie = await createSessionCookie(
      {
        user,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || null,
        tokenExpiresAt: Date.now() + (tokens.expires_in || 604800) * 1000
      },
      env
    );

    return new Response(null, {
      status: 302,
      headers: {
        Location: frontendUrl,
        "Set-Cookie": sessionCookie,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("Error en callback de Discord:", error.message);

    return Response.json(
      {
        success: false,
        message: "No se pudo completar el inicio de sesión con Discord."
      },
      { status: 500 }
    );
  }
}
