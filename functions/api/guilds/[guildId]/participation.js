import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function authorize(request, env, guildId) {
  if (!/^\d{15,22}$/.test(guildId)) {
    return { success: false, response: json({ success: false, message: "El identificador del servidor no es válido." }, 400) };
  }
  const result = await authorizeGuild(request, env, guildId);
  if (!result.success) return { success: false, response: json({ success: false, message: result.error }, result.status || 500) };
  return { success: true };
}

const DEFAULTS = {
  enabled: false, channel_ids: [], cooldown_seconds: 60,
  min_message_length: 5, daily_limit: 100, ignore_commands: true
};

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorize(request, env, guildId);
  if (!access.success) return access.response;
  const client = getDatabase(env);
  try {
    await client.connect();
    const [guild, settingsResult, stats, topMembers, history] = await Promise.all([
      client.query("SELECT guild_id FROM guilds WHERE guild_id = $1", [guildId]),
      client.query(
        `SELECT s.*, m.enabled AS module_enabled
         FROM participation_settings s
         LEFT JOIN module_settings m ON m.guild_id = s.guild_id AND m.module_key = 'community'
         WHERE s.guild_id = $1`, [guildId]),
      client.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int AS last_24h,
                COUNT(DISTINCT user_id)::int AS members
         FROM participation_events WHERE guild_id = $1`, [guildId]),
      client.query(
        `SELECT user_id, COUNT(*)::int AS total
         FROM participation_events WHERE guild_id = $1
         GROUP BY user_id ORDER BY total DESC LIMIT 10`, [guildId]),
      client.query(
        `SELECT user_id, channel_id, created_at
         FROM participation_events WHERE guild_id = $1
         ORDER BY created_at DESC LIMIT 25`, [guildId])
    ]);
    if (!guild.rowCount) return json({ success: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    const row = settingsResult.rows[0] || {};
    return json({
      success: true,
      module_enabled: Boolean(row.module_enabled),
      settings: {
        ...DEFAULTS,
        ...row,
        enabled: Boolean(row.enabled),
        channel_ids: Array.isArray(row.channel_ids) ? row.channel_ids : []
      },
      stats: stats.rows[0],
      top_members: topMembers.rows,
      history: history.rows
    });
  } catch (error) {
    console.error("Error cargando Participación:", error);
    return json({ success: false, message: "No se pudo cargar la configuración de Participación." }, 500);
  } finally { await client.end().catch(() => {}); }
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorize(request, env, guildId);
  if (!access.success) return access.response;
  let body;
  try { body = await request.json(); } catch { return json({ success: false, message: "Solicitud no válida." }, 400); }

  const channels = body?.channel_ids;
  const cooldown = Number(body?.cooldown_seconds);
  const minLength = Number(body?.min_message_length);
  const dailyLimit = Number(body?.daily_limit);
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      typeof body.enabled !== "boolean" || !Array.isArray(channels) || channels.length > 100 ||
      channels.some(id => typeof id !== "string" || !/^\d{15,22}$/.test(id)) ||
      !Number.isInteger(cooldown) || cooldown < 0 || cooldown > 3600 ||
      !Number.isInteger(minLength) || minLength < 1 || minLength > 500 ||
      !Number.isInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 1000 ||
      typeof body.ignore_commands !== "boolean" ||
      (body.enabled && channels.length === 0)) {
    return json({ success: false, message: "Revisa los canales y los límites de actividad." }, 400);
  }

  const client = getDatabase(env);
  try {
    await client.connect();
    const guild = await client.query("SELECT guild_id FROM guilds WHERE guild_id = $1", [guildId]);
    if (!guild.rowCount) return json({ success: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    const normalizedChannels = [...new Set(channels)];
    await client.query(
      `INSERT INTO participation_settings
       (guild_id, enabled, channel_ids, cooldown_seconds, min_message_length, daily_limit, ignore_commands, updated_at)
       VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, NOW())
       ON CONFLICT (guild_id) DO UPDATE SET
         enabled = EXCLUDED.enabled, channel_ids = EXCLUDED.channel_ids,
         cooldown_seconds = EXCLUDED.cooldown_seconds,
         min_message_length = EXCLUDED.min_message_length,
         daily_limit = EXCLUDED.daily_limit,
         ignore_commands = EXCLUDED.ignore_commands, updated_at = NOW()`,
      [guildId, body.enabled, JSON.stringify(normalizedChannels), cooldown, minLength, dailyLimit, body.ignore_commands]
    );
    return json({ success: true, message: "Configuración de Participación guardada.", settings: {
      enabled: body.enabled, channel_ids: normalizedChannels, cooldown_seconds: cooldown,
      min_message_length: minLength, daily_limit: dailyLimit, ignore_commands: body.ignore_commands
    }});
  } catch (error) {
    console.error("Error guardando Participación:", error);
    return json({ success: false, message: "No se pudo guardar la configuración de Participación." }, 500);
  } finally { await client.end().catch(() => {}); }
}
