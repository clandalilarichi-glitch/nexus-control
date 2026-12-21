import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

const PREFIX = "invites:config:";
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const DEFAULT_CONFIG = {
  invites_enabled: false,
  vanity_enabled: false,
  welcome_channel_id: null,
  log_channel_id: null,
  welcome_message: "¡Bienvenido/a {user}! Invitado por {inviter}.",
  welcome_image_url: "",
  invite_rewards: [],
  invite_milestones: [
    { threshold: 3, coins: 300, xp: 150, enabled: true },
    { threshold: 5, coins: 600, xp: 300, enabled: true },
    { threshold: 10, coins: 1500, xp: 750, enabled: true },
    { threshold: 25, coins: 4000, xp: 2000, enabled: true },
    { threshold: 50, coins: 9000, xp: 4500, enabled: true },
    { threshold: 100, coins: 20000, xp: 10000, enabled: true }
  ],
  vanity_levels: [
    { level: 1, requiredUses: 25, roleId: null, rewardText: "Rol exclusivo + insignia Bronce", badgeName: "Bronce", badgeEmoji: "🥉" },
    { level: 2, requiredUses: 100, roleId: null, rewardText: "Rol exclusivo + recompensa Plata", badgeName: "Plata", badgeEmoji: "🥈" },
    { level: 3, requiredUses: 250, roleId: null, rewardText: "Rol exclusivo + recompensa Oro", badgeName: "Oro", badgeEmoji: "🥇" }
  ]
};

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `invites:permission:${session.sessionId}:${guildId}`;
  const cached = await controlKv(env, "AUTH_SESSIONS").get(cacheKey);
  let guild = null;
  if (cached) { try { guild = JSON.parse(cached); } catch { guild = null; } }
  if (!guild) {
    const guilds = await discordFetch("/users/@me/guilds", session.accessToken);
    const found = guilds.find(item => item.id === guildId);
    if (!found) return { error: json({ error: "No tienes acceso a este servidor." }, 403) };
    guild = { id: found.id, owner: Boolean(found.owner), permissions: found.permissions || "0" };
    await controlKv(env, "AUTH_SESSIONS").put(cacheKey, JSON.stringify(guild), { expirationTtl: 120 });
  }
  const permissions = BigInt(guild.permissions || "0");
  if (!guild.owner && (permissions & ADMINISTRATOR) !== ADMINISTRATOR && (permissions & MANAGE_GUILD) !== MANAGE_GUILD)
    return { error: json({ error: "Necesitas permisos para gestionar el servidor." }, 403) };
  return { session, guild };
}

function validate(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "La configuración debe ser un objeto JSON.";
  const allowed = new Set(Object.keys(DEFAULT_CONFIG));
  for (const key of Object.keys(config)) if (!allowed.has(key)) return "Campo no permitido: " + key;
  for (const key of ["invites_enabled", "vanity_enabled"])
    if (key in config && typeof config[key] !== "boolean") return key + " debe ser booleano.";
  for (const key of ["welcome_channel_id", "log_channel_id"])
    if (key in config && config[key] !== null && (typeof config[key] !== "string" || !/^\d{17,20}$/.test(config[key]))) return "El ID del canal no es válido.";
  if ("welcome_message" in config && (typeof config.welcome_message !== "string" || !config.welcome_message.trim() || config.welcome_message.length > 1000)) return "El mensaje debe tener entre 1 y 1000 caracteres.";
  if ("welcome_image_url" in config && (typeof config.welcome_image_url !== "string" || config.welcome_image_url.length > 2048 || (config.welcome_image_url && !config.welcome_image_url.toLowerCase().startsWith("https://")))) return "La imagen debe utilizar una URL HTTPS válida.";
  if ("vanity_levels" in config) {
    if (!Array.isArray(config.vanity_levels) || config.vanity_levels.length !== 3) return "Debes configurar exactamente los tres niveles Vanity.";
    const expected = [1,2,3];
    for (let i=0;i<3;i++) {
      const item=config.vanity_levels[i];
      if (!item || item.level !== expected[i] || !Number.isInteger(item.requiredUses) || item.requiredUses < 1 || item.requiredUses > 1000000)
        return "Revisa los requisitos de los niveles Vanity.";
      if (item.roleId !== null && (typeof item.roleId !== "string" || !/^\d{17,20}$/.test(item.roleId))) return "Hay un ID de rol Vanity no válido.";
      if (typeof item.rewardText !== "string" || item.rewardText.length > 500) return "La descripción de la recompensa es demasiado larga.";
      if (typeof item.badgeName !== "string" || !item.badgeName.trim() || item.badgeName.length > 40) return "El nombre de la insignia debe tener entre 1 y 40 caracteres.";
      if (typeof item.badgeEmoji !== "string" || !item.badgeEmoji.trim() || [...item.badgeEmoji].length > 8) return "El emoji de la insignia no es válido.";
    }
    if (!(config.vanity_levels[0].requiredUses < config.vanity_levels[1].requiredUses && config.vanity_levels[1].requiredUses < config.vanity_levels[2].requiredUses))
      return "Los requisitos deben aumentar de un nivel al siguiente.";
  }
  if ("invite_milestones" in config) {
    if (!Array.isArray(config.invite_milestones) || config.invite_milestones.length > 20) return "Puedes configurar hasta 20 hitos de recompensa.";
    const seen = new Set();
    for (const item of config.invite_milestones) {
      if (!item || !Number.isInteger(item.threshold) || item.threshold < 1 || item.threshold > 1000000 ||
          !Number.isSafeInteger(item.coins) || item.coins < 0 || item.coins > 1000000000 ||
          !Number.isSafeInteger(item.xp) || item.xp < 0 || item.xp > 1000000000 ||
          typeof item.enabled !== "boolean" || (!item.coins && !item.xp)) return "Revisa los importes y umbrales de las recompensas.";
      if (seen.has(item.threshold)) return "No puedes repetir un mismo hito.";
      seen.add(item.threshold);
    }
  }
  if ("invite_rewards" in config) {
    if (!Array.isArray(config.invite_rewards) || config.invite_rewards.length > 10) return "Puedes configurar hasta 10 recompensas por invitaciones.";
    const roleIds = new Set();
    let previous = 0;
    for (const reward of config.invite_rewards) {
      if (!reward || !Number.isInteger(reward.requiredInvites) || reward.requiredInvites < 1 || reward.requiredInvites > 1000000)
        return "Revisa los objetivos de invitaciones: deben ser números enteros positivos.";
      if (reward.requiredInvites <= previous) return "Los objetivos de invitaciones deben estar ordenados de menor a mayor.";
      previous = reward.requiredInvites;
      if (typeof reward.roleId !== "string" || !/^\d{17,20}$/.test(reward.roleId)) return "Cada recompensa necesita un ID de rol válido.";
      if (roleIds.has(reward.roleId)) return "No puedes repetir el mismo rol en varias recompensas.";
      roleIds.add(reward.roleId);
      if (typeof reward.rewardText !== "string" || reward.rewardText.length > 500) return "La descripción de la recompensa es demasiado larga.";
    }
  }
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const guildId=params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error) return access.error;
  const raw=await controlKv(env, "AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw) return json({config:DEFAULT_CONFIG,updatedAt:null});
  try { return json(JSON.parse(raw)); } catch { return json({error:"La configuración guardada no es válida."},500); }
}

export async function onRequestPut({ request, env, params }) {
  const guildId=params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({error:"ID de servidor no válido."},400);
  const access=await authorizeGuild(request,env,guildId);
  if(access.error) return access.error;
  let body;
  try { body=await request.json(); } catch { return json({error:"El cuerpo debe ser JSON válido."},400); }
  const error=validate(body);
  if(error) return json({error},400);
  const key=PREFIX+guildId;
  let current={config:DEFAULT_CONFIG};
  const raw=await controlKv(env, "AUTH_SESSIONS").get(key);
  if(raw) { try { current=JSON.parse(raw); } catch { current={config:DEFAULT_CONFIG}; } }
  const config={...DEFAULT_CONFIG,...(current.config||{}),...body};
  const saved={guildId,config,updatedAt:new Date().toISOString()};
  await controlKv(env, "AUTH_SESSIONS").put(key,JSON.stringify(saved));
  return json({success:true,...saved});
}
