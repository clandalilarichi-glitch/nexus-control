
import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";

function json(data, status = 200) {
  return Response.json(data, { status });
}

export async function onRequestGet({ request, env, params }) {
  const authorization = await authorizeGuild(
    request,
    env,
    params.guildId
  );

  if (!authorization.success) {
    return json({
      success: false,
      authenticated: authorization.status !== 401,
      message: authorization.error
    }, authorization.status);
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const result = await client.query(
      `SELECT *
       FROM guild_settings
       WHERE guild_id = $1
       LIMIT 1`,
      [params.guildId]
    );

    return json({
      success: true,
      settings: result.rows[0] || null
    });
  } catch (error) {
    console.error("Error cargando configuración:", error);

    return json({
      success: false,
      message: "No se pudo cargar la configuración del servidor."
    }, 500);
  } finally {
    await client.end().catch(() => {});
  }
}

export async function onRequestPatch({ request, env, params }) {
  const authorization = await authorizeGuild(
    request,
    env,
    params.guildId
  );

  if (!authorization.success) {
    return json({
      success: false,
      authenticated: authorization.status !== 401,
      message: authorization.error
    }, authorization.status);
  }

  const client = getDatabase(env);

  try {
    const body = await request.json();

    const allowedFields = [
      "language",
      "timezone"
    ];

    const updates = Object.entries(body).filter(
      ([key, value]) =>
        allowedFields.includes(key) &&
        typeof value === "string" &&
        value.trim().length > 0
    );

    if (updates.length === 0) {
      return json({
        success: false,
        message: "No hay ajustes válidos para actualizar."
      }, 400);
    }

    if (updates.some(([key]) => key === "timezone")) {
      try {
        new Intl.DateTimeFormat("es", {
          timeZone: body.timezone
        });
      } catch {
        return json({
          success: false,
          message: "La zona horaria no es válida."
        }, 400);
      }
    }

    await client.connect();

    const columns = updates.map(([key], index) =>
      `${key} = $${index + 2}`
    );

    const values = updates.map(([, value]) => value);

    const result = await client.query(
      `UPDATE guild_settings
       SET ${columns.join(", ")}, updated_at = NOW()
       WHERE guild_id = $1
       RETURNING *`,
      [params.guildId, ...values]
    );

    if (result.rowCount === 0) {
      return json({
        success: false,
        message: "No se encontró la configuración del servidor."
      }, 404);
    }

    return json({
      success: true,
      settings: result.rows[0]
    });
  } catch (error) {
    console.error("Error guardando configuración:", error);

    return json({
      success: false,
      message: "No se pudo guardar la configuración del servidor."
    }, 500);
  } finally {
    await client.end().catch(() => {});
  }
}
