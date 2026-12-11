
import { getDatabase } from "../../../../../lib/db.js";
import { authorizeGuild } from "../../../../../lib/discord-auth.js";

function normalizeCaseType(value) {
  const allowed = ["warn", "timeout", "kick", "ban", "unban"];

  if (!value || value === "all") {
    return null;
  }

  return allowed.includes(value) ? value : undefined;
}

function validDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date.toISOString();
}

function authorizationError(authorization) {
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

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;

  if (!/^\d{15,22}$/.test(guildId || "")) {
    return Response.json(
      { success: false, error: "ID de servidor no válido." },
      { status: 400 }
    );
  }

  const authorization = await authorizeGuild(request, env, guildId);

  if (!authorization.success) {
    return authorizationError(authorization);
  }

  const url = new URL(request.url);

  const type = normalizeCaseType(url.searchParams.get("type"));
  const search = (url.searchParams.get("search") || "")
    .trim()
    .slice(0, 100);

  const from = validDate(url.searchParams.get("from"));
  const to = validDate(url.searchParams.get("to"));

  if (type === undefined) {
    return Response.json(
      { success: false, error: "Tipo de sanción no válido." },
      { status: 400 }
    );
  }

  if (from === undefined || to === undefined) {
    return Response.json(
      { success: false, error: "Una de las fechas no es válida." },
      { status: 400 }
    );
  }

  if (from && to && new Date(from) > new Date(to)) {
    return Response.json(
      {
        success: false,
        error: "La fecha inicial no puede ser posterior a la final."
      },
      { status: 400 }
    );
  }

  const requestedLimit = Number(url.searchParams.get("limit") || 100);
  const requestedOffset = Number(url.searchParams.get("offset") || 0);

  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 200)
    : 100;

  const offset = Number.isInteger(requestedOffset)
    ? Math.max(requestedOffset, 0)
    : 0;

  const conditions = ["guild_id = $1"];
  const values = [guildId];

  function addCondition(sql, value) {
    values.push(value);
    conditions.push(sql.replace("?", `$${values.length}`));
  }

  if (type) {
    addCondition("action_type = ?", type);
  }

  if (search) {
    values.push(`%${search}%`);
    const position = values.length;

    conditions.push(`
      (
        target_username ILIKE $${position}
        OR CAST(target_user_id AS TEXT) ILIKE $${position}
        OR moderator_username ILIKE $${position}
        OR CAST(moderator_user_id AS TEXT) ILIKE $${position}
        OR reason ILIKE $${position}
      )
    `);
  }

  if (from) {
    addCondition("created_at >= ?", from);
  }

  if (to) {
    addCondition("created_at <= ?", to);
  }

  const whereClause = conditions.join(" AND ");
  const client = getDatabase(env);

  try {
    await client.connect();

    const countResult = await client.query(
      `
        SELECT COUNT(*)::int AS total
        FROM moderation_cases
        WHERE ${whereClause}
      `,
      values
    );

    const casesResult = await client.query(
      `
        SELECT *
        FROM moderation_cases
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${values.length + 1}
        OFFSET $${values.length + 2}
      `,
      [...values, limit, offset]
    );

    return Response.json({
      success: true,
      cases: casesResult.rows,
      total: countResult.rows[0]?.total || 0,
      limit,
      offset
    });

  } catch (error) {
    console.error("Error consultando historial de moderación:", error);

    return Response.json(
      {
        success: false,
        error: "No se pudo consultar el historial de sanciones."
      },
      { status: 500 }
    );

  } finally {
    await client.end().catch(() => {});
  }
}

export async function onRequestPost({ request, env, params }) {
  const guildId = params.guildId;

  if (!/^\d{15,22}$/.test(guildId || "")) {
    return Response.json(
      { success: false, error: "ID de servidor no válido." },
      { status: 400 }
    );
  }

  const authorization = await authorizeGuild(request, env, guildId);

  if (!authorization.success) {
    return authorizationError(authorization);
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

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { success: false, error: "Los datos enviados no son válidos." },
      { status: 400 }
    );
  }

  const actionType = normalizeCaseType(body.action_type);
  const targetUserId = String(body.target_user_id || "").trim();
  const reason = typeof body.reason === "string"
    ? body.reason.trim()
    : "";

  if (!actionType) {
    return Response.json(
      { success: false, error: "Tipo de sanción no válido." },
      { status: 400 }
    );
  }

  if (!/^\d{15,22}$/.test(targetUserId)) {
    return Response.json(
      {
        success: false,
        error: "Introduce un ID de usuario de Discord válido."
      },
      { status: 400 }
    );
  }

  if (!reason || reason.length > 1000) {
    return Response.json(
      {
        success: false,
        error: "El motivo es obligatorio y no puede superar los 1000 caracteres."
      },
      { status: 400 }
    );
  }

  let durationMinutes = null;

  if (actionType === "timeout") {
    durationMinutes = Number(body.duration_minutes);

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

  const metadataInput = body.metadata &&
    typeof body.metadata === "object" &&
    !Array.isArray(body.metadata)
      ? body.metadata
      : {};

  const metadata = {
    progressive: actionType === "warn" &&
      metadataInput.progressive === true
  };

  const moderator = authorization.session?.user || {};

  const moderatorUserId = /^\d{15,22}$/.test(String(moderator.id || ""))
    ? String(moderator.id)
    : null;

  const moderatorUsername = String(
    moderator.global_name ||
    moderator.globalName ||
    moderator.username ||
    "Moderador"
  ).slice(0, 100);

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
          error: "El servidor no está registrado en la base de datos."
        },
        { status: 404 }
      );
    }

    const result = await client.query(
      `
        INSERT INTO moderation_cases (
          guild_id,
          target_user_id,
          target_username,
          action_type,
          reason,
          moderator_user_id,
          moderator_username,
          duration_minutes,
          status,
          source,
          metadata
        )
        VALUES (
          $1, $2, NULL, $3, $4, $5, $6, $7,
          'pending',
          'control_panel',
          $8::jsonb
        )
        RETURNING *
      `,
      [
        guildId,
        targetUserId,
        actionType,
        reason,
        moderatorUserId,
        moderatorUsername,
        durationMinutes,
        JSON.stringify(metadata)
      ]
    );

    return Response.json(
      {
        success: true,
        message: "Solicitud registrada y pendiente de ejecución por NEXUS BOT.",
        case: result.rows[0]
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Error registrando solicitud de moderación:", error);

    return Response.json(
      {
        success: false,
        error: "No se pudo registrar la solicitud de sanción."
      },
      { status: 500 }
    );

  } finally {
    await client.end().catch(() => {});
  }
}
