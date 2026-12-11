import { getDatabase } from "../../lib/db.js";

export async function onRequestGet({ env }) {
  const client = getDatabase(env);

  try {
    await client.connect();

    const result = await client.query(
      "SELECT NOW() AS current_time"
    );

    return Response.json({
      success: true,
      database: "connected",
      currentTime: result.rows[0].current_time
    });
  } catch (error) {
    console.error("Error de conexión con PostgreSQL:", error.message);

    return Response.json({
      success: false,
      database: "disconnected",
      error: "No se pudo conectar con PostgreSQL."
    }, { status: 500 });
  } finally {
    await client.end().catch(() => {});
  }
}
