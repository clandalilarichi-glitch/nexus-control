
import { getDatabase } from "../../../../../../lib/db.js";
import { authorizeGuild } from "../../../../../../lib/discord-auth.js";

async function checkAuthorization(request, env, guildId) {
  const authorization = await authorizeGuild(request, env, guildId);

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

  return null;
}

export async function onRequestPatch({ request, env, params }) {
  const { guildId, ruleId } = params;

  if (!/^\d{15,22}$/.test(guildId || "")) {
    return Response.json(
      { success: false, error: "ID de servidor no válido." },
      { status: 400 }
    );
  }

  if (!/^\d+$/.test(ruleId || "")) {
    return Response.json(
      { success: false, error: "ID de regla no válido." },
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

  const allowedFields = [
    "warning_count",
    "action_type",
    "duration_minutes",
    "enabled"
  ];

  const suppliedFields = Object.keys(body);

  if (
    suppliedFields.length === 0 ||
    suppliedFields.some((field) => !allowedFields.includes(field))
  ) {
    return Response.json(
      { success: false, error: "Los campos enviados no son válidos." },
      { status: 400 }
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(body, "warning_count") &&
    (!Number.isInteger(body.warning_count) ||
      body.warning_count < 1 ||
      body.warning_count > 1000)
  ) {
    return Response.json(
      { success: false, error: "El número de advertencias debe estar entre 1 y 1000." },
      { status: 400 }
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(body, "action_type") &&
    !["timeout", "kick", "ban"].includes(body.action_type)
  ) {
    return Response.json(
      { success: false, error: "La acción debe ser timeout, kick o ban." },
      { status: 400 }
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(body, "duration_minutes") &&
    body.duration_minutes !== null &&
    (!Number.isInteger(body.duration_minutes) ||
      body.duration_minutes < 1 ||
      body.duration_minutes > 40320)
  ) {
    return Response.json(
      { success: false, error: "La duración debe estar entre 1 y 40320 minutos." },
      { status: 400 }
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(body, "enabled") &&
    typeof body.enabled !== "boolean"
  ) {
    return Response.json(
      { success: false, error: "enabled debe ser true o false." },
      { status: 400 }
    );
  }

  const authorizationError = await checkAuthorization(
    request,
    env,
    guildId
  );

  if (authorizationError) {
    return authorizationError;
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const existingResult = await client.query(
      `
        SELECT *
        FROM moderation_progressive_rules
        WHERE id = $1 AND guild_id = $2
        LIMIT 1
      `,
      [ruleId, guildId]
    );

    if (existingResult.rowCount === 0) {
      return Response.json(
        { success: false, error: "No se encontró la regla progresiva." },
        { status: 404 }
      );
    }

    const existing = existingResult.rows[0];

    const warningCount = body.warning_count ?? existing.warning_count;
    const actionType = body.action_type ?? existing.action_type;

    let durationMinutes;

    if (actionType === "timeout") {
      durationMinutes = Object.prototype.hasOwnProperty.call(
        body,
        "duration_minutes"
      )
        ? body.duration_minutes
        : existing.duration_minutes;

      if (
        !Number.isInteger(durationMinutes) ||
        durationMinutes < 1 ||
        durationMinutes > 40320
      ) {
        return Response.json(
          {
            success: false,
            error: "Una regla de timeout necesita una duración entre 1 y 40320 minutos."
          },
          { status: 400 }
        );
      }
    } else {
      durationMinutes = null;
    }

    const enabled = Object.prototype.hasOwnProperty.call(body, "enabled")
      ? body.enabled
      : existing.enabled;

    const result = await client.query(
      `
        UPDATE moderation_progressive_rules
        SET
          warning_count = $1,
          action_type = $2,
          duration_minutes = $3,
          enabled = $4,
          updated_at = NOW()
        WHERE id = $5 AND guild_id = $6
        RETURNING *
      `,
      [warningCount, actionType, durationMinutes, enabled, ruleId, guildId]
    );

    return Response.json({
      success: true,
      rule: result.rows[0]
    });

  } catch (error) {
    if (error.code === "23505") {
      return Response.json(
        {
          success: false,
          error: "Ya existe otra regla con ese número de advertencias."
        },
        { status: 409 }
      );
    }

    console.error("Error editando regla progresiva:", error);

    return Response.json(
      {
        success: false,
        error: "No se pudo editar la regla progresiva."
      },
      { status: 500 }
    );

  } finally {
    await client.end().catch(() => {});
  }
}

export async function onRequestDelete({ request, env, params }) {
  const { guildId, ruleId } = params;

  if (!/^\d{15,22}$/.test(guildId || "")) {
    return Response.json(
      { success: false, error: "ID de servidor no válido." },
      { status: 400 }
    );
  }

  if (!/^\d+$/.test(ruleId || "")) {
    return Response.json(
      { success: false, error: "ID de regla no válido." },
      { status: 400 }
    );
  }

  const authorizationError = await checkAuthorization(
    request,
    env,
    guildId
  );

  if (authorizationError) {
    return authorizationError;
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const result = await client.query(
      `
        DELETE FROM moderation_progressive_rules
        WHERE id = $1 AND guild_id = $2
        RETURNING id
      `,
      [ruleId, guildId]
    );

    if (result.rowCount === 0) {
      return Response.json(
        { success: false, error: "No se encontró la regla progresiva." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      deleted_id: result.rows[0].id
    });

  } catch (error) {
    console.error("Error eliminando regla progresiva:", error);

    return Response.json(
      {
        success: false,
        error: "No se pudo eliminar la regla progresiva."
      },
      { status: 500 }
    );

  } finally {
    await client.end().catch(() => {});
  }
}
