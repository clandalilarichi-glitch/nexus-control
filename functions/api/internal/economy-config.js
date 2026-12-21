import { controlKv } from "../../_lib/control-kv.js";
import { controlKv } from "../../_lib/control-kv.js";
import { json } from "../../_lib/auth.js";
import { readBotGuildRecords } from "../../_lib/bot-guild-records.js";

const PREFIX = "economy:config:";
const RPG_ZONES_KEY = "economy:rpg:zones:global";
const RPG_ITEMS_KEY = "economy:rpg:items:global";
const RPG_RECIPES_KEY = "economy:rpg:recipes:global";
const RPG_PETS_KEY = "economy:rpg:pets:global";
const RPG_PET_SETTINGS_KEY = "economy:rpg:pet-settings:global";
const RPG_PROFESSIONS_KEY = "economy:rpg:professions:global";
const RPG_MISSIONS_KEY = "economy:rpg:missions:global";
const RPG_BOSSES_KEY = "economy:rpg:bosses:global";
const RPG_RACES_KEY = "economy:rpg:races:global";

async function safeEqual(left, right) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right))
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let difference = 0;
  for (let index = 0; index < x.length; index += 1) difference |= x[index] ^ y[index];
  return difference === 0;
}

export async function onRequestGet({ request, env }) {
  try {
  const secret = env.BOT_STATS_SECRET;
  if (!secret) return json({ error: "La integración del bot no está configurada." }, 503);
  const authorization = request.headers.get("Authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || !(await safeEqual(supplied, secret))) return json({ error: "No autorizado." }, 401);
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  const records = await readBotGuildRecords(env, PREFIX);

  const readJson = async (key, fallback) => {
    const raw = await controlKv(env, "AUTH_SESSIONS").get(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      throw new Error("El dato global de Economía no contiene JSON válido: " + key);
    }
  };

  const readNonEmptyArray = async (key, fallback) => {
    const value = await readJson(key, fallback);
    return Array.isArray(value) && value.length > 0 ? value : fallback;
  };

  const [
    rpgZones,
    rpgItems,
    rpgRecipes,
    rpgPets,
    rpgPetSettings,
    rpgProfessions,
    rpgMissions,
    rpgBosses,
    rpgRaces
  ] = await Promise.all([
    readJson(RPG_ZONES_KEY, []),
    readJson(RPG_ITEMS_KEY, []),
    readJson(RPG_RECIPES_KEY, []),
    readNonEmptyArray(RPG_PETS_KEY, [
      { species_key: "pet_fox", name: "Zorrito", rarity: "common", weight: 55, hatch_seconds: 1800, emoji: "🦊", active: true },
      { species_key: "pet_owl", name: "Búho", rarity: "uncommon", weight: 27, hatch_seconds: 1800, emoji: "🦉", active: true },
      { species_key: "pet_wolf", name: "Lobo lunar", rarity: "rare", weight: 13, hatch_seconds: 1800, emoji: "🐺", active: true },
      { species_key: "pet_dragon", name: "Dragón celestial", rarity: "epic", weight: 4, hatch_seconds: 1800, emoji: "🐉", active: true },
      { species_key: "pet_phoenix", name: "Fénix", rarity: "legendary", weight: 1, hatch_seconds: 1800, emoji: "🔥", active: true }
    ]),
    readJson(RPG_PET_SETTINGS_KEY, null),
    readNonEmptyArray(RPG_PROFESSIONS_KEY, [
      {
        profession_key: "prof_worker",
        name: "Trabajador",
        description: "Realiza turnos de trabajo para ganar monedas y experiencia.",
        emoji: "🧰",
        active: true,
        required_level: 1,
        max_level: 50,
        base_reward: 50,
        xp_per_shift: 10,
        cooldown_seconds: 300,
        shift_duration_minutes: 30,
        streak_bonus_percent: 5,
        promotion_every_levels: 5,
        minigame_type: "precision",
        difficulty: 1,
        tasks: ["Completa tu turno", "Supera la prueba del trabajo"]
      }
    ]),
    readJson(RPG_MISSIONS_KEY, []),
    readJson(RPG_BOSSES_KEY, []),
    readJson(RPG_RACES_KEY, [])
  ]);

  const configs = records.flatMap((value) => {
    if (!value?.guildId || !Array.isArray(value.items) || !value.updatedAt) return [];
    return [{
      guildId: value.guildId,
      items: value.items,
      robbery: value.robbery || { success_chance_percent: 50, cooldown_minutes: 60, max_amount: 5000, fine_percent: 25 },
      activities: value.activities || {},
      rpg: value.rpg || { enabled: true, activities: {} },
      activity_rewards: value.activity_rewards || { chat: { enabled: true, reward: 5, cooldown_seconds: 60, daily_limit: 300 }, voice: { enabled: true, reward: 10, interval_minutes: 10, daily_limit: 300 } },
      role_salaries: value.role_salaries || [],
      updatedAt: value.updatedAt
    }];
  });
  return json({ configs, rpg_zones: rpgZones, rpg_items: rpgItems, rpg_recipes: rpgRecipes, rpg_pets: rpgPets, rpg_pet_settings: rpgPetSettings, rpg_professions: rpgProfessions, rpg_missions: rpgMissions, rpg_bosses: rpgBosses, rpg_races: rpgRaces, count: configs.length, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[NEXUS CONTROL] Error interno en economy-config.js:", error?.stack || error?.message || error);
    return json({ error: "Error interno al consultar la configuración.", endpoint: "economy-config.js", detail: String(error?.message || error || "Error desconocido") }, 500);
  }
}
