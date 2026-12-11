
import { getDatabase } from "../../../../../../../lib/db.js";
import { authorizeGuild } from "../../../../../../../lib/discord-auth.js";

export async function onRequestGet({ request, env, params }) {
  const { guildId, userId } = params;

  if (!/^\d{15,22}$/.test(guildId || "")) {
    return Response.json(
      { success: false, error: "ID de servidor no válido." },
      { status: 400 }
    );
  }

  if (!/^\d{15,22}$/.test(userId || "")) {
    return Response.json(
      { success: false, error: "ID de usuario no válido." },
      { status: 400 }
    );
  }

  const authorization = await authorizeGuild(
    request,
    env,
    guildId
  );

  if (!authorization.success) {
    return Response.json(
      {
        success: false,
        error: authorization.error,
        ...(authorization.discordStatus
          ? { discordStatus: authorization.discordStatus }
          : {}),
        ...(authorization.discordResponse
          ? { discordResponse: authorization.discordResponse }
          : {}),
        ...(authorization.retryAfter
          ? { retryAfter: authorization.retryAfter }
          : {})
      },
      { status: authorization.status || 500 }
    );
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const result = await client.query(
      `
        SELECT *
        FROM moderation_cases
        WHERE guild_id = $1
          AND target_user_id = $2
          AND action_type = 'warn'
        ORDER BY created_at DESC
      `,
      [guildId, userId]
    );

    return Response.json({
      success: true,
      user_id: userId,
      total: result.rows.length,
      warnings: result.rows
    });

  } catch (error) {
    console.error(
      "Error consultando advertencias del usuario:",
      error
    );

    return Response.json(
      {
        success: false,
        error: "No se pudieron consultar las advertencias."
      },
      { status: 500 }
    );

  } finally {
    await client.end().catch(() => {});
  }
}
