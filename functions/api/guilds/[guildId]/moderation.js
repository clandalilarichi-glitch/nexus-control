
import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guildId || "");

  if (!/^\d{15,22}$/.test(guildId)) {
    return Response.json({
      success: false,
      message: "El identificador del servidor no es válido."
    }, { status: 400 });
  }

  const authorization = await authorizeGuild(
    request,
    env,
    guildId
  );

  if (!authorization.success) {
    return Response.json({
      success: false,
      message: authorization.error,
      ...(authorization.discordStatus
        ? { discordStatus: authorization.discordStatus }
        : {}),
      ...(authorization.discordResponse
        ? { discordResponse: authorization.discordResponse }
        : {}),
      ...(authorization.retryAfter
        ? { retryAfter: authorization.retryAfter }
        : {})
    }, { status: authorization.status || 500 });
  }

  const client = getDatabase(env);

  try {
    await client.connect();

    const guildResult = await client.query(
      `SELECT guild_id
       FROM guilds
       WHERE guild_id = $1`,
      [guildId]
    );

    if (guildResult.rows.length === 0) {
      return Response.json({
        success: false,
        botPresent: false,
        message: "NEXUS BOT todavía no está registrado en este servidor."
      }, { status: 409 });
    }

    await client.query(
      `INSERT INTO moderation_settings (guild_id)
       VALUES ($1)
       ON CONFLICT (guild_id) DO NOTHING`,
      [guildId]
    );

    const [settings, counts, rules] = await Promise.all([
      client.query(
        `SELECT progressive_enabled
         FROM moderation_settings
         WHERE guild_id = $1`,
        [guildId]
      ),

      client.query(
        `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (
             WHERE action_type = 'warn'
           )::int AS warns,
           COUNT(*) FILTER (
             WHERE action_type = 'timeout'
           )::int AS timeouts,
           COUNT(*) FILTER (
             WHERE action_type = 'kick'
           )::int AS kicks,
           COUNT(*) FILTER (
             WHERE action_type = 'ban'
           )::int AS bans,
           COUNT(*) FILTER (
             WHERE action_type = 'unban'
           )::int AS unbans
         FROM moderation_cases
         WHERE guild_id = $1`,
        [guildId]
      ),

      client.query(
        `SELECT
           id,
           warning_count,
           action_type,
           duration_minutes,
           enabled,
           created_at,
           updated_at
         FROM moderation_progressive_rules
         WHERE guild_id = $1
         ORDER BY warning_count ASC`,
        [guildId]
      )
    ]);

    return Response.json({
      success: true,
      settings: settings.rows[0],
      counts: counts.rows[0],
      rules: rules.rows
    });

  } catch (error) {
    console.error("Error cargando moderación:", error);

    return Response.json({
      success: false,
      message: "No se pudo cargar la configuración de moderación."
    }, { status: 500 });

  } finally {
    await client.end().catch(() => {});
  }
}
