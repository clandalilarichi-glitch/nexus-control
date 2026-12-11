
import { getDatabase } from "../../../../../lib/db.js";
import { authorizeGuild } from "../../../../../lib/discord-auth.js";

export async function onRequestPost({ request, env, params }) {
  const guildId = params.guildId;

  if (!/^\d{15,22}$/.test(guildId || "")) {
    return Response.json(
      { success: false, error: "ID de servidor no válido." },
      { status: 400 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, error: "El cuerpo de la solicitud no es válido." },
      { status: 400 }
    );
  }

  const warningCount = Number(body.warning_count);
  const actionType = body.action_type;
  const durationMinutes = body.duration_minutes;

  if (
    !Number.isInteger(warningCount) ||
    warningCount < 1 ||
    warningCount > 1000
  ) {
    return Response.json(
      {
        success: false,
        error: "El número de advertencias debe estar entre 1 y 1000."
      },
      { status: 400 }
    );
  }

  if (!["timeout", "kick", "ban"].includes(actionType)) {
    return Response.json(
      {
        success: false,
        error: "La acción debe ser timeout, kick o ban."
      },
      { status: 400 }
    );
  }

  if (actionType === "timeout") {
    if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 40320
    ) {
      return Response.json(
        {
          success: false,
          error: "La duración del timeout debe estar entre 1 y 40320 minutos."
        },
        { status: 400 }
      );
    }
  }

  if (actionType !== "timeout" && durationMinutes != null) {
    return Response.json(
      {
        success: false,
        error: "Kick y ban no necesitan duración."
      },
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

    const guildResult = await client.query(
      "SELECT guild_id FROM guilds WHERE guild_id = $1 LIMIT 1",
      [guildId]
    );

    if (guildResult.rowCount === 0) {
      return Response.json(
        {
          success: false,
          error: "El bot todavía no está registrado en este servidor."
        },
        { status: 409 }
      );
    }

    const result = await client.query(
      `
        INSERT INTO moderation_progressive_rules (
          guild_id,
          warning_count,
          action_type,
          duration_minutes,
          enabled
        )
        VALUES ($1, $2, $3, $4, TRUE)
        ON CONFLICT (guild_id, warning_count)
        DO UPDATE SET
          action_type = EXCLUDED.action_type,
          duration_minutes = EXCLUDED.duration_minutes,
          enabled = TRUE,
          updated_at = NOW()
        RETURNING *
      `,
      [
        guildId,
        warningCount,
        actionType,
        actionType === "timeout" ? durationMinutes : null
      ]
    );

    return Response.json({
      success: true,
      rule: result.rows[0]
    });

  } catch (error) {
    console.error("Error creando regla progresiva:", error);

    return Response.json(
      {
        success: false,
        error: "No se pudo crear la regla progresiva."
      },
      { status: 500 }
    );

  } finally {
    await client.end().catch(() => {});
  }
}
