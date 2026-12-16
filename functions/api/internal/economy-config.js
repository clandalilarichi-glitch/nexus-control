import { json } from "../../_lib/auth.js";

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
  const configs = [];
  let rpgZones = null, rpgItems = null, rpgRecipes = null, rpgPets = null, rpgPetSettings = null, rpgProfessions = null, rpgMissions = null, rpgBosses = null, rpgRaces = null;
  const [zonesRaw,itemsRaw,recipesRaw,petsRaw,petSettingsRaw,professionsRaw,missionsRaw,bossesRaw,racesRaw] = await Promise.all([env.AUTH_SESSIONS.get(RPG_ZONES_KEY),env.AUTH_SESSIONS.get(RPG_ITEMS_KEY),env.AUTH_SESSIONS.get(RPG_RECIPES_KEY),env.AUTH_SESSIONS.get(RPG_PETS_KEY),env.AUTH_SESSIONS.get(RPG_PET_SETTINGS_KEY),env.AUTH_SESSIONS.get(RPG_PROFESSIONS_KEY),env.AUTH_SESSIONS.get(RPG_MISSIONS_KEY),env.AUTH_SESSIONS.get(RPG_BOSSES_KEY),env.AUTH_SESSIONS.get(RPG_RACES_KEY)]);
  if (zonesRaw) { try { rpgZones = JSON.parse(zonesRaw); } catch { return json({ error: "El catálogo global de zonas no es válido." }, 500); } }
  if (itemsRaw) { try { rpgItems = JSON.parse(itemsRaw); } catch { return json({ error: "El catálogo global de objetos RPG no es válido." }, 500); } }
  if (recipesRaw) { try { rpgRecipes = JSON.parse(recipesRaw); } catch { return json({ error: "El catálogo global de recetas RPG no es válido." }, 500); } }
  if (petsRaw) { try { rpgPets = JSON.parse(petsRaw); } catch { return json({ error: "El catálogo global de mascotas RPG no es válido." }, 500); } }
  if (petSettingsRaw) { try { rpgPetSettings = JSON.parse(petSettingsRaw); } catch { return json({ error: "Los ajustes globales de mascotas RPG no son válidos." }, 500); } }
  if (professionsRaw) { try { rpgProfessions = JSON.parse(professionsRaw).map(p => ({ ...p, minigame_type: p.minigame_type || "precision", difficulty: Number(p.difficulty || 1) })); } catch { return json({ error: "El catálogo global de profesiones RPG no es válido." }, 500); } }
  if (missionsRaw) { try { rpgMissions = JSON.parse(missionsRaw); } catch { return json({ error: "El catálogo global de misiones RPG no es válido." }, 500); } }
  if (bossesRaw) { try { rpgBosses = JSON.parse(bossesRaw); } catch { return json({ error: "El catálogo global de jefes RPG no es válido." }, 500); } }
  if (racesRaw) { try { rpgRaces = JSON.parse(racesRaw); } catch { return json({ error: "El catálogo global de carreras RPG no es válido." }, 500); } }
  let cursor;
  do {
    const page = await env.AUTH_SESSIONS.list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const key of page.keys) {
      const raw = await env.AUTH_SESSIONS.get(key.name);
      if (!raw) continue;
      try {
        const value = JSON.parse(raw);
        if (value?.guildId && Array.isArray(value.items) && value.updatedAt)
          configs.push({ guildId: value.guildId, items: value.items, robbery: value.robbery || { success_chance_percent: 50, cooldown_minutes: 60, max_amount: 5000, fine_percent: 25 }, activities: value.activities || {}, rpg: value.rpg || { enabled: true, activities: {} }, activity_rewards: value.activity_rewards || { chat: { enabled: true, reward: 5, cooldown_seconds: 60, daily_limit: 300 }, voice: { enabled: true, reward: 10, interval_minutes: 10, daily_limit: 300 } }, role_salaries: value.role_salaries || [], updatedAt: value.updatedAt });
      } catch { /* Ignorar configuraciones dañadas. */ }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return json({ configs, rpg_zones: rpgZones, rpg_items: rpgItems, rpg_recipes: rpgRecipes, rpg_pets: rpgPets, rpg_pet_settings: rpgPetSettings, rpg_professions: rpgProfessions, rpg_missions: rpgMissions, rpg_bosses: rpgBosses, rpg_races: rpgRaces, count: configs.length, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[NEXUS CONTROL] Error interno en economy-config.js:", error?.stack || error?.message || error);
    return json({ error: "Error interno al consultar la configuración.", endpoint: "economy-config.js", detail: String(error?.message || error || "Error desconocido") }, 500);
  }
}
