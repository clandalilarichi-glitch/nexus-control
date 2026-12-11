
import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";
import { readSession } from "../../../../lib/session.js";

const API = "https://discord.com/api/v10";

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function authorize(request, env, guildId) {
  if (!/^\d{15,22}$/.test(guildId)) {
    return { success: false, response: json({ success: false, message: "El identificador del servidor no es válido." }, 400) };
  }
  const result = await authorizeGuild(request, env, guildId);
  if (!result.success) return { success: false, response: json({ success: false, message: result.error }, result.status || 500) };
  return { success: true, session: result.session };
}

async function authorizeAnnouncementPublisher(request, env, guildId) {
  const adminAccess = await authorize(request, env, guildId);
  if (adminAccess.success) return adminAccess;
  if (adminAccess.response?.status !== 403) return adminAccess;
  const session = await readSession(request, env);
  if (!session?.user?.id || !session?.accessToken) return adminAccess;
  try {
    const response = await fetch("https://discord.com/api/users/@me/guilds", {
      headers: { Authorization: `Bearer ${session.accessToken}` }
    });
    if (!response.ok) return adminAccess;
    const guilds = await response.json();
    if (!Array.isArray(guilds) || !guilds.some(guild => guild.id === guildId)) return adminAccess;
    return { success: true, session, roleLimited: true };
  } catch { return adminAccess; }
}

async function checkPublisher(guildId, allowedRoles, accessToken) {
  if (!allowedRoles.length || !accessToken) return false;
  const response = await fetch(`https://discord.com/api/users/@me/guilds/${guildId}/member`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!response.ok) return false;
  const member = await response.json();
  return (member.roles || []).some(roleId => allowedRoles.includes(roleId));
}

function validImage(value) {
  if (!value) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

export async function onRequestGet({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorizeAnnouncementPublisher(request, env, guildId);
  if (!access.success) return access.response;
  const client = getDatabase(env);
  try {
    await client.connect();
    const [guild, settingsResult, history] = await Promise.all([
      client.query("SELECT guild_id FROM guilds WHERE guild_id = $1", [guildId]),
      client.query(
        `SELECT s.*, m.enabled AS module_enabled, gs.timezone
         FROM community_announcement_settings s
         LEFT JOIN module_settings m ON m.guild_id = s.guild_id AND m.module_key = 'community'
         LEFT JOIN guild_settings gs ON gs.guild_id = s.guild_id
         WHERE s.guild_id = $1`, [guildId]),
      client.query(
        `SELECT id, title, content, image_url, status, scheduled_at, created_at, published_at, error_message
         FROM community_announcements WHERE guild_id = $1
         ORDER BY created_at DESC LIMIT 30`, [guildId])
    ]);
    if (!guild.rowCount) return json({ success: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    const row = settingsResult.rows[0] || {};
    const allowedRoles = Array.isArray(row.allowed_role_ids) ? row.allowed_role_ids : [];
    if (access.roleLimited && (!allowedRoles.length || !await checkPublisher(guildId, allowedRoles, access.session?.accessToken))) {
      return json({ success: false, message: "No tienes un rol autorizado para acceder a Anuncios." }, 403);
    }
    return json({
      success: true,
      can_manage_settings: !access.roleLimited,
      timezone: row.timezone || "Europe/Madrid",
      settings: {
        enabled: Boolean(row.enabled),
        module_enabled: Boolean(row.module_enabled),
        channel_id: row.channel_id || "",
        allowed_role_ids: Array.isArray(row.allowed_role_ids) ? row.allowed_role_ids : [],
        scheduling_enabled: Boolean(row.scheduling_enabled)
      },
      announcements: history.rows
    });
  } catch (error) {
    console.error("Error cargando Anuncios:", error);
    return json({ success: false, message: "No se pudo cargar la configuración de Anuncios." }, 500);
  } finally { await client.end().catch(() => {}); }
}

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorize(request, env, guildId);
  if (!access.success) return access.response;
  let body;
  try { body = await request.json(); } catch { return json({ success: false, message: "Solicitud no válida." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ success: false, message: "Solicitud no válida." }, 400);

  const channelId = String(body.channel_id || "").trim();
  const roles = body.allowed_role_ids;
  if (typeof body.enabled !== "boolean" || typeof body.scheduling_enabled !== "boolean" ||
      (body.enabled && !/^\d{15,22}$/.test(channelId)) ||
      (channelId && !/^\d{15,22}$/.test(channelId)) ||
      !Array.isArray(roles) || roles.length > 50 ||
      roles.some(role => typeof role !== "string" || !/^\d{15,22}$/.test(role))) {
    return json({ success: false, message: "Revisa el canal, la programación y los roles autorizados." }, 400);
  }
  const client = getDatabase(env);
  try {
    await client.connect();
    const guild = await client.query("SELECT guild_id FROM guilds WHERE guild_id = $1", [guildId]);
    if (!guild.rowCount) return json({ success: false, message: "NEXUS BOT no está registrado en este servidor." }, 409);
    await client.query(
      `INSERT INTO community_announcement_settings
       (guild_id, enabled, channel_id, allowed_role_ids, scheduling_enabled, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, $5, NOW())
       ON CONFLICT (guild_id) DO UPDATE SET
         enabled = EXCLUDED.enabled, channel_id = EXCLUDED.channel_id,
         allowed_role_ids = EXCLUDED.allowed_role_ids,
         scheduling_enabled = EXCLUDED.scheduling_enabled, updated_at = NOW()`,
      [guildId, body.enabled, channelId || null, JSON.stringify([...new Set(roles)]), body.scheduling_enabled]
    );
    return json({ success: true, message: "Configuración de Anuncios guardada.", settings: {
      enabled: body.enabled, channel_id: channelId, allowed_role_ids: [...new Set(roles)],
      scheduling_enabled: body.scheduling_enabled
    }});
  } catch (error) {
    console.error("Error guardando Anuncios:", error);
    return json({ success: false, message: "No se pudo guardar la configuración de Anuncios." }, 500);
  } finally { await client.end().catch(() => {}); }
}

export async function onRequestPost({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const access = await authorizeAnnouncementPublisher(request, env, guildId);
  if (!access.success) return access.response;

  let body;
  try { body = await request.json(); } catch { return json({ success: false, message: "Solicitud no válida." }, 400); }
  const title = String(body?.title || "").trim();
  const content = String(body?.content || "").trim();
  const imageUrl = String(body?.image_url || "").trim();
  const scheduledAt = body?.scheduled_at ? new Date(body.scheduled_at) : null;
  if (!title || title.length > 256 || !content || content.length > 4000 ||
      imageUrl.length > 1000 || !validImage(imageUrl) ||
      (body?.mode === "schedule" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()) || scheduledAt.getTime() < Date.now() + 60000))) {
    return json({ success: false, message: "Revisa el título, el contenido, la imagen y la fecha. La programación debe ser al menos dentro de un minuto." }, 400);
  }

  const client = getDatabase(env);
  try {
    await client.connect();
    const result = await client.query(
      `SELECT s.enabled, s.channel_id, s.allowed_role_ids, s.scheduling_enabled,
              m.enabled AS module_enabled
       FROM community_announcement_settings s
       LEFT JOIN module_settings m ON m.guild_id = s.guild_id AND m.module_key = 'community'
       WHERE s.guild_id = $1`, [guildId]);
    const settings = result.rows[0];
    if (!settings?.module_enabled || !settings.enabled || !settings.channel_id) {
      return json({ success: false, message: "Activa Comunidad y configura Anuncios antes de publicar." }, 409);
    }
    const allowedRoles = Array.isArray(settings.allowed_role_ids) ? settings.allowed_role_ids : [];
    if (access.roleLimited && !allowedRoles.length) {
      return json({ success: false, message: "El administrador debe configurar los roles autorizados para que el staff pueda publicar." }, 403);
    }
    if (access.roleLimited && !await checkPublisher(guildId, allowedRoles, access.session?.accessToken)) {
      return json({ success: false, message: "No tienes un rol autorizado para publicar anuncios." }, 403);
    }

    if (body.mode === "schedule") {
      if (!settings.scheduling_enabled) return json({ success: false, message: "La programación está desactivada en este servidor." }, 409);
      const queued = await client.query(
        `INSERT INTO community_announcements
         (guild_id, channel_id, title, content, image_url, status, scheduled_at, created_by)
         VALUES ($1, $2, $3, $4, $5, 'scheduled', $6, $7)
         RETURNING id, title, status, scheduled_at, created_at`,
        [guildId, settings.channel_id, title, content, imageUrl || null, scheduledAt.toISOString(), access.session?.user?.id || null]
      );
      return json({ success: true, message: "Anuncio programado correctamente.", announcement: queued.rows[0] }, 201);
    }

    if (body.mode !== "publish") return json({ success: false, message: "Modo de publicación no válido." }, 400);
    const pending = await client.query(
      `INSERT INTO community_announcements
       (guild_id, channel_id, title, content, image_url, status, created_by)
       VALUES ($1, $2, $3, $4, $5, 'queued', $6)
       RETURNING id, title, status, created_at`,
      [guildId, settings.channel_id, title, content, imageUrl || null, access.session?.user?.id || null]
    );
    return json({
      success: true,
      message: "Anuncio añadido a la cola de publicación. NEXUS BOT lo enviará en breve.",
      announcement: pending.rows[0]
    }, 202);
  } catch (error) {
    console.error("Error publicando/programando anuncio:", error);
    return json({ success: false, message: error.status === 403 ? "NEXUS BOT no tiene permiso para publicar en ese canal." : "No se pudo publicar el anuncio." }, error.status === 403 ? 403 : 500);
  } finally { await client.end().catch(() => {}); }
}
