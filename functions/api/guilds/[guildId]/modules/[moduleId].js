
import { getDatabase } from "../../../../../lib/db.js";
import { authorizeGuild } from "../../../../../lib/discord-auth.js";

const FREE_MODULES = [
  "moderation",
  "community",
  "welcome",
  "goodbye",
  "levels",
  "economy",
  "giveaways",
  "invites",
  "boosters",
  "alliances",
  "affiliations",
  "applications",
  "tickets",
  "suggestions",
  "bump",
  "votes",
  "birthdays",
  "polls",
  "reminders",
  "starboard",
  "afk",
  "translation",
  "profiles",
  "verification",
  "anti_phishing",
  "achievements",
  "reports"
];

const PREMIUM_MODULES = [
  "partners",
  "temporary_voice",
  "calendar",
  "backups",
  "custom_commands",
  "confessions",
  "music",
  "tournaments",
  "notifications",
  "ai",
  "staff_stats",
  "web_panel",
  "radio",
  "audit_log",
  "temporary_roles",
  "minigames",
  "onboarding",
  "automations",
  "diagnostics",
  "api",
  "scheduled_posts"
];

export async function onRequestPatch({ request, env, params }) {
  const guildId = String(params.guildId || "");
  const moduleId = String(params.moduleId || "");

  if (!/^\d{15,22}$/.test(guildId)) {
    return Response.json({
      success: false,
      message: "El identificador del servidor no es válido."
    }, { status: 400 });
  }

  const isFree = FREE_MODULES.includes(moduleId);
  const isPremium = PREMIUM_MODULES.includes(moduleId);

  if (!isFree && !isPremium) {
    return Response.json({
      success: false,
      message: "El módulo indicado no existe."
    }, { status: 404 });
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

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({
      success: false,
      message: "El contenido de la solicitud no es válido."
    }, { status: 400 });
  }

  if (typeof body.enabled !== "boolean") {
    return Response.json({
      success: false,
      message: "El estado del módulo debe ser verdadero o falso."
    }, { status: 400 });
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
        message: "NEXUS BOT no está registrado en este servidor."
      }, { status: 409 });
    }

    if (body.enabled && isPremium) {
      const premiumResult = await client.query(
        `SELECT
           premium_status,
           premium_expires_at,
           premium_trial_expires_at,
           premium_permanent
         FROM guild_settings
         WHERE guild_id = $1`,
        [guildId]
      );

      const premium = premiumResult.rows[0] || {};
      const now = Date.now();

      const isNexusGaming =
        Boolean(env.GUILD_ID) &&
        guildId === String(env.GUILD_ID);

      const trialActive =
        premium.premium_status === "trial" &&
        premium.premium_trial_expires_at &&
        new Date(premium.premium_trial_expires_at).getTime() > now;

      const subscriptionActive =
        premium.premium_status === "premium" &&
        premium.premium_expires_at &&
        new Date(premium.premium_expires_at).getTime() > now;

      const premiumActive =
        isNexusGaming ||
        Boolean(premium.premium_permanent) ||
        Boolean(trialActive) ||
        Boolean(subscriptionActive);

      if (!premiumActive) {
        return Response.json({
          success: false,
          message: "Este módulo requiere una suscripción NEXUS BOT PREMIUM."
        }, { status: 403 });
      }
    }

    const result = await client.query(
      `INSERT INTO module_settings (guild_id, module_key, enabled)
       VALUES ($1, $2, $3)
       ON CONFLICT (guild_id, module_key)
       DO UPDATE SET
         enabled = EXCLUDED.enabled,
         updated_at = NOW()
       RETURNING enabled, updated_at`,
      [guildId, moduleId, body.enabled]
    );

    return Response.json({
      success: true,
      message: body.enabled
        ? "Módulo activado correctamente."
        : "Módulo desactivado correctamente.",
      module: {
        id: moduleId,
        enabled: result.rows[0].enabled,
        configured_enabled: result.rows[0].enabled,
        updated_at: result.rows[0].updated_at
      }
    });

  } catch (error) {
    console.error("Error actualizando módulo:", error);

    return Response.json({
      success: false,
      message: "No se pudo guardar el cambio del módulo."
    }, { status: 500 });

  } finally {
    await client.end().catch(() => {});
  }
}
