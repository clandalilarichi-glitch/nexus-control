
import { getDatabase } from "../../../../lib/db.js";
import { authorizeGuild } from "../../../../lib/discord-auth.js";

const MODULES = [
  { id: "moderation", name: "Moderación y seguridad", tier: "FREE" },
  { id: "community", name: "Comunidad", tier: "FREE" },
  { id: "levels", name: "Niveles, XP y rachas", tier: "FREE" },
  { id: "economy", name: "Economía", tier: "FREE" },
  { id: "giveaways", name: "Sorteos y eventos", tier: "FREE" },
  { id: "invites", name: "Invitaciones y Vanity", tier: "FREE" },
  { id: "boosters", name: "Boosters", tier: "FREE" },
  { id: "alliances", name: "Alianzas", tier: "FREE" },
  { id: "affiliations", name: "Afiliaciones", tier: "FREE" },
  { id: "partners", name: "Socios", tier: "PREMIUM" },
  { id: "applications", name: "Postulaciones", tier: "FREE" },
  { id: "tickets", name: "Tickets y soporte", tier: "FREE" },
  { id: "suggestions", name: "Sugerencias", tier: "FREE" },
  { id: "bump", name: "Bump", tier: "FREE" },
  { id: "votes", name: "Votos", tier: "FREE" },
  { id: "temporary_voice", name: "Salas de voz temporales", tier: "PREMIUM" },
  { id: "calendar", name: "Calendario y eventos", tier: "PREMIUM" },
  { id: "backups", name: "Copias de seguridad", tier: "PREMIUM" },
  { id: "custom_commands", name: "Comandos personalizados", tier: "PREMIUM" },
  { id: "birthdays", name: "Cumpleaños", tier: "PREMIUM" },
  { id: "polls", name: "Encuestas avanzadas", tier: "FREE" },
  { id: "reminders", name: "Recordatorios", tier: "PREMIUM" },
  { id: "starboard", name: "Starboard", tier: "FREE" },
  { id: "confessions", name: "Confesiones anónimas", tier: "PREMIUM" },
  { id: "afk", name: "Sistema AFK", tier: "FREE" },
  { id: "music", name: "Música", tier: "PREMIUM" },
  { id: "translation", name: "Traducción", tier: "FREE" },
  { id: "tournaments", name: "Torneos y competiciones", tier: "PREMIUM" },
  { id: "profiles", name: "Perfiles y reputación", tier: "FREE" },
  { id: "notifications", name: "Notificaciones externas", tier: "PREMIUM" },
  { id: "ai", name: "Inteligencia artificial", tier: "PREMIUM" },
  { id: "staff_stats", name: "Estadísticas y gestión de staff", tier: "PREMIUM" },
  { id: "web_panel", name: "Panel web", tier: "PREMIUM" },
  { id: "radio", name: "Radio FM", tier: "PREMIUM" },
  { id: "verification", name: "Verificación avanzada", tier: "FREE" },
  { id: "anti_phishing", name: "Anti-estafas y anti-phishing", tier: "FREE" },
  { id: "audit_log", name: "Registro de auditoría avanzado", tier: "PREMIUM" },
  { id: "temporary_roles", name: "Roles temporales", tier: "PREMIUM" },
  { id: "achievements", name: "Logros y desafíos", tier: "FREE" },
  { id: "minigames", name: "Minijuegos y trivia", tier: "PREMIUM" },
  { id: "onboarding", name: "Onboarding inteligente", tier: "PREMIUM" },
  { id: "reports", name: "Reportes de usuarios", tier: "FREE" },
  { id: "automations", name: "Automatizaciones inteligentes", tier: "PREMIUM" },
  { id: "diagnostics", name: "Diagnóstico del servidor", tier: "PREMIUM" },
  { id: "api", name: "API e integraciones externas", tier: "PREMIUM" },
  { id: "scheduled_posts", name: "Publicaciones programadas", tier: "PREMIUM" }
];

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
      // La ausencia de una fila en PostgreSQL no demuestra que el bot
      // esté fuera del servidor de Discord. Se devuelve un estado de
      // sincronización pendiente y nunca una orden automática de invitar.
      return Response.json({
        success: false,
        botPresent: null,
        registrationPending: true,
        message: "NEXUS BOT todavía no está sincronizado con la base de datos de NEXUS CONTROL. No es necesario volver a invitarlo si ya aparece en tu servidor."
      }, { status: 503 });
    }

    const settingsResult = await client.query(
      `SELECT module_key AS id, enabled AS configured_enabled, updated_at
       FROM module_settings
       WHERE guild_id = $1`,
      [guildId]
    );

    const storedModules = new Map(
      settingsResult.rows.map(module => [module.id, module])
    );

    const premiumResult = await client.query(
      `SELECT
         premium_status,
         premium_plan,
         premium_expires_at,
         premium_trial_used,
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

    const modules = MODULES.map(definition => {
      const stored = storedModules.get(definition.id);
      const configuredEnabled = stored?.configured_enabled ?? false;

      return {
        id: definition.id,
        name: definition.name,
        tier: definition.tier,
        enabled:
          Boolean(configuredEnabled) &&
          (definition.tier === "FREE" || premiumActive),
        configured_enabled: Boolean(configuredEnabled),
        updated_at: stored?.updated_at ?? null
      };
    });

    return Response.json({
      success: true,
      guild_id: guildId,
      total: modules.length,
      premium: {
        active: premiumActive,
        permanent: isNexusGaming || Boolean(premium.premium_permanent),
        trial: Boolean(trialActive),
        plan: premium.premium_plan || null
      },
      modules
    });

  } catch (error) {
    console.error("Error consultando módulos:", error);

    return Response.json({
      success: false,
      message: "No se pudieron consultar los módulos."
    }, { status: 500 });

  } finally {
    await client.end().catch(() => {});
  }
}
