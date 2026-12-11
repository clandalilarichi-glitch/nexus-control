import { getDatabase } from "../../lib/db.js";

export async function onRequestGet({ env }) {
  const client = getDatabase(env);

  try {
    await client.connect();

    const result = await client.query(
      `SELECT
         COALESCE(SUM(member_count), 0)::BIGINT AS estimated_members,
         COUNT(*)::INTEGER AS tracked_servers,
         MAX(updated_at) AS updated_at
       FROM guild_member_stats`
    );

    const row = result.rows[0] || {};

    return Response.json({
      success: true,
      estimated_members: Number(row.estimated_members || 0),
      tracked_servers: Number(row.tracked_servers || 0),
      updated_at: row.updated_at || null
    }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    console.error("Error consultando estadísticas globales:", error.message);

    return Response.json({
      success: false,
      message: "No se pudieron consultar las estadísticas de alcance."
    }, { status: 500 });
  } finally {
    await client.end().catch(() => {});
  }
}
