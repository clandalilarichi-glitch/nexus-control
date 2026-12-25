import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch, getSession, json } from "../../../../_lib/auth.js";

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
const ADMINISTRATOR = 0x8n;
const MANAGE_GUILD = 0x20n;
const CATEGORIES = new Set(["roles","objects","experience","customization","packs","weekly"]);
const RPG_ACTIVITIES = ["fishing","mining","exploration","woodcutting","hunting","crafting","pets","professions","market","clubs","golems","races"];
const DEFAULT_MARKET_SETTINGS = { enabled:true, listing_fee_percent:2, sale_tax_percent:5, max_active_listings:10, listing_duration_hours:168, min_unit_price:1, max_unit_price:100000000, allow_auctions:false, auction_min_increment:10, auction_duration_hours:48, max_quantity:10000 };
const DEFAULT_CLUB_SETTINGS = { enabled:true, creation_cost:5000, max_members:25, xp_per_coin_donated:1, level_xp_base:1000, bank_deposit_limit:1000000, allow_member_deposits:true, allow_member_withdrawals:false, upgrades_enabled:true, upgrade_cost_multiplier:2 };
const DEFAULT_GOLEM_SETTINGS = { enabled:true, purchase_cost:10000, max_per_user:3, collection_interval_minutes:60, max_storage_per_golem:100, maintenance_interval_hours:24, maintenance_cost:250, upgrade_base_cost:2500, max_level:10, allowed_activities:["fishing","mining","exploration","woodcutting"] };
const DEFAULT_RPG = { enabled: true, activities: Object.fromEntries(RPG_ACTIVITIES.map(key => [key, { enabled: true, cooldown_seconds: 300, reward_xp: 10 }])), market_settings: DEFAULT_MARKET_SETTINGS, clubs_settings: DEFAULT_CLUB_SETTINGS, golems_settings: DEFAULT_GOLEM_SETTINGS };

async function authorizeGuild(request, env, guildId) {
  const session = await getSession(request, env);
  if (!session) return { error: json({ error: "Inicia sesión con Discord para continuar." }, 401) };
  const cacheKey = `economy:permission:${session.sessionId}:${guildId}`;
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

function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || !Array.isArray(body.items) || body.items.length > 200)
    return "El catálogo debe contener una lista de hasta 200 artículos.";
  const keys = new Set();
  for (const item of body.items) {
    if (!item || typeof item.item_key !== "string" || !/^[a-z0-9_-]{2,60}$/.test(item.item_key))
      return "Cada artículo necesita una clave única válida.";
    if (keys.has(item.item_key)) return "No puedes repetir claves de artículos.";
    keys.add(item.item_key);
    if (typeof item.name !== "string" || !item.name.trim() || item.name.length > 100)
      return "El nombre debe tener entre 1 y 100 caracteres.";
    if (typeof item.description !== "string" || item.description.length > 240)
      return "La descripción no puede superar 240 caracteres.";
    if (!CATEGORIES.has(item.category)) return "La categoría de un artículo no es válida.";
    if (!Number.isSafeInteger(item.price) || item.price < 1 || item.price > 1000000000)
      return "El precio debe ser un número entero entre 1 y 1.000.000.000.";
    if (item.stock !== null && (!Number.isSafeInteger(item.stock) || item.stock < 0 || item.stock > 1000000000))
      return "Las existencias deben ser ilimitadas o un entero no negativo.";
    if (item.weekly_only !== undefined && typeof item.weekly_only !== "boolean")
      return "weekly_only debe ser booleano.";
    if (item.active !== undefined && typeof item.active !== "boolean")
      return "active debe ser booleano.";
    if (item.metadata !== undefined && (!item.metadata || typeof item.metadata !== "object" || Array.isArray(item.metadata)))
      return "Los datos adicionales deben ser un objeto.";
    const metadata = item.metadata || {};
    if (item.category === "roles") {
      if (typeof metadata.role_id !== "string" || !/^\d{17,20}$/.test(metadata.role_id)) return "Los artículos de rol necesitan un ID de rol de Discord válido.";
      if (metadata.duration_hours !== undefined && metadata.duration_hours !== null && (!Number.isSafeInteger(metadata.duration_hours) || metadata.duration_hours < 1 || metadata.duration_hours > 87600)) return "La duración del rol debe estar entre 1 y 87.600 horas o quedar vacía para que sea permanente.";
    }
    if (item.category === "experience" && (!Number.isSafeInteger(metadata.xp_amount) || metadata.xp_amount < 1 || metadata.xp_amount > 1000000000)) return "Los artículos de experiencia necesitan una cantidad de XP entre 1 y 1.000.000.000.";
  }
  const rpg = body.rpg || DEFAULT_RPG;
  if (!rpg || typeof rpg !== "object" || Array.isArray(rpg) || typeof rpg.enabled !== "boolean" ||
      !rpg.activities || typeof rpg.activities !== "object" || Array.isArray(rpg.activities))
    return "La configuración de Economía RPG no es válida.";
  const market = { ...DEFAULT_MARKET_SETTINGS, ...(rpg.market_settings || {}) };
  const marketRanges = { listing_fee_percent:[0,25], sale_tax_percent:[0,25], max_active_listings:[1,100], listing_duration_hours:[1,720], min_unit_price:[1,1000000000], max_unit_price:[1,1000000000], auction_min_increment:[1,1000000000], auction_duration_hours:[1,168], max_quantity:[1,1000000] };
  if (typeof market.enabled !== "boolean" || typeof market.allow_auctions !== "boolean") return "La configuración del mercado RPG no es válida.";
  for (const [key,[min,max]] of Object.entries(marketRanges)) if (!Number.isSafeInteger(market[key]) || market[key] < min || market[key] > max) return "Ajuste de mercado RPG no válido: " + key + ".";
  if (market.min_unit_price > market.max_unit_price) return "El precio mínimo no puede superar el precio máximo.";
  if (rpg.items !== undefined) {
    if (!Array.isArray(rpg.items) || rpg.items.length > 500) return "El catálogo RPG admite hasta 500 objetos.";
    const itemKeys = new Set();
    const itemTypes = ["material","fish","ore","wood","tool","bait","consumable","egg","pet","recipe","treasure","furniture","collectible","other"];
    const rarities = ["common","uncommon","rare","epic","legendary","mythic"];
    for (const item of rpg.items) {
      if (!item || !/^[a-z0-9_]{2,80}$/.test(item.item_key || "") || itemKeys.has(item.item_key)) return "Cada objeto RPG necesita una clave única válida.";
      itemKeys.add(item.item_key);
      if (typeof item.name !== "string" || !item.name.trim() || item.name.length > 120 || typeof item.description !== "string" || item.description.length > 500) return "El nombre o descripción de un objeto RPG no son válidos.";
      if (!itemTypes.includes(item.item_type) || !rarities.includes(item.rarity)) return "El tipo o rareza de un objeto RPG no son válidos.";
      if (typeof item.stackable !== "boolean" || !Number.isSafeInteger(item.max_stack) || item.max_stack < 1 || item.max_stack > 1000000 || !Number.isSafeInteger(item.base_value) || item.base_value < 0 || item.base_value > 1000000000 || typeof item.sellable !== "boolean" || typeof item.tradable !== "boolean" || typeof item.active !== "boolean") return "Los valores, apilado o permisos de un objeto RPG no son válidos.";
      if (!item.stackable && item.max_stack !== 1) return "Los objetos no apilables deben tener máximo de pila igual a 1.";
      if (item.metadata !== undefined && (!item.metadata || typeof item.metadata !== "object" || Array.isArray(item.metadata))) return "Los metadatos de un objeto RPG deben ser un objeto.";
      if (item.item_type === "tool" && (!Number.isSafeInteger(item.metadata?.max_durability) || item.metadata.max_durability < 1 || item.metadata.max_durability > 10000 || !["fishing","mining","woodcutting"].includes(item.metadata?.tool_category))) return "Las herramientas necesitan durabilidad y una categoría válidas.";
      if (item.item_type === "consumable" && item.metadata?.use_effect !== undefined) {
        const effect = item.metadata.use_effect;
        if (!effect || !["restore_energy","grant_xp"].includes(effect.type) || !Number.isSafeInteger(effect.amount) || effect.amount < 1 || effect.amount > 10000) return "Los consumibles solo pueden restaurar energía o conceder entre 1 y 10.000 XP.";
      }
    }
  }
  if (rpg.recipes !== undefined) {
    if (!Array.isArray(rpg.recipes) || rpg.recipes.length > 500) return "El catálogo RPG admite hasta 500 recetas.";
    const recipeKeys = new Set();
    const availableItems = new Set((rpg.items || []).filter(item => item && item.active).map(item => item.item_key));
    for (const recipe of rpg.recipes) {
      if (!recipe || !/^[a-z0-9_]{2,80}$/.test(recipe.recipe_key || "") || recipeKeys.has(recipe.recipe_key)) return "Cada receta necesita una clave única válida.";
      recipeKeys.add(recipe.recipe_key);
      const outputItem = (rpg.items || []).find(item => item.item_key === recipe.output_item_key && item.active);
      if (!availableItems.has(recipe.output_item_key) || !outputItem || ["egg","pet"].includes(outputItem.item_type)) return "El resultado debe ser un objeto fabricable compatible; los huevos y mascotas se gestionan desde su propio sistema.";
      if (!Number.isSafeInteger(recipe.output_quantity) || recipe.output_quantity < 1 || recipe.output_quantity > (outputItem.item_type === "tool" ? 10 : 1000) ||
          !Number.isSafeInteger(recipe.required_level) || recipe.required_level < 1 || recipe.required_level > 10000 ||
          !Number.isSafeInteger(recipe.duration_seconds) || recipe.duration_seconds < 0 || recipe.duration_seconds > 86400 ||
          !Number.isSafeInteger(recipe.crafting_xp) || recipe.crafting_xp < 0 || recipe.crafting_xp > 1000000 ||
          typeof recipe.active !== "boolean" || !Array.isArray(recipe.ingredients) || recipe.ingredients.length < 1 || recipe.ingredients.length > 30)
        return "Los datos de una receta o sus ingredientes no son válidos.";
      const ingredients = new Set();
      for (const ingredient of recipe.ingredients) {
        if (!ingredient || !availableItems.has(ingredient.item_key) || ingredients.has(ingredient.item_key) ||
            !Number.isSafeInteger(ingredient.quantity) || ingredient.quantity < 1 || ingredient.quantity > 1000000)
          return "Cada ingrediente debe existir, ser único y tener una cantidad válida.";
        ingredients.add(ingredient.item_key);
      }
    }
  }
  if (rpg.pets !== undefined) {
    if (!Array.isArray(rpg.pets) || rpg.pets.length < 1 || rpg.pets.length > 200) return "El catálogo debe tener entre 1 y 200 especies de mascotas.";
    const keys = new Set();
    let activeWeight = 0;
    for (const pet of rpg.pets) {
      if (!pet || !/^[a-z0-9_]{2,80}$/.test(pet.species_key || "") || keys.has(pet.species_key) ||
          typeof pet.name !== "string" || !pet.name.trim() || pet.name.length > 120 ||
          !["common","uncommon","rare","epic","legendary","mythic"].includes(pet.rarity) ||
          !Number.isSafeInteger(pet.weight) || pet.weight < 0 || pet.weight > 1000000 ||
          !Number.isSafeInteger(pet.hatch_seconds) || pet.hatch_seconds < 0 || pet.hatch_seconds > 2592000 ||
          typeof pet.emoji !== "string" || !pet.emoji.trim() || pet.emoji.length > 12 || typeof pet.active !== "boolean")
        return "Los datos de una especie de mascota no son válidos.";
      keys.add(pet.species_key);
      if (pet.active) activeWeight += pet.weight;
    }
    if (activeWeight < 1) return "Debe existir al menos una especie activa con peso de aparición mayor que cero.";
  }
  if (rpg.professions !== undefined) {
    if (!Array.isArray(rpg.professions) || rpg.professions.length < 1 || rpg.professions.length > 200) return "El catálogo admite entre 1 y 200 profesiones.";
    const keys = new Set();
    for (const p of rpg.professions) {
      if (!p || !/^[a-z0-9_]{2,80}$/.test(p.profession_key || "") || keys.has(p.profession_key)) return "Cada profesión necesita una clave única válida.";
      keys.add(p.profession_key);
      if (typeof p.name !== "string" || !p.name.trim() || p.name.length > 120 || typeof p.description !== "string" || p.description.length > 500 ||
          typeof p.emoji !== "string" || !p.emoji.trim() || p.emoji.length > 12 || typeof p.active !== "boolean" ||
          !Number.isSafeInteger(p.required_level) || p.required_level < 1 || p.required_level > 10000 ||
          !Number.isSafeInteger(p.max_level) || p.max_level < 1 || p.max_level > 10000 || p.max_level < p.required_level ||
          !Number.isSafeInteger(p.base_reward) || p.base_reward < 0 || p.base_reward > 100000000 ||
          !Number.isSafeInteger(p.xp_per_shift) || p.xp_per_shift < 0 || p.xp_per_shift > 1000000 ||
          !Number.isSafeInteger(p.cooldown_seconds) || p.cooldown_seconds < 0 || p.cooldown_seconds > 604800 ||
          !Number.isSafeInteger(p.shift_duration_minutes) || p.shift_duration_minutes < 1 || p.shift_duration_minutes > 1440 ||
          !Number.isSafeInteger(p.streak_bonus_percent) || p.streak_bonus_percent < 0 || p.streak_bonus_percent > 100 ||
          !Number.isSafeInteger(p.promotion_every_levels) || p.promotion_every_levels < 1 || p.promotion_every_levels > 10000 ||
          !["precision","memory","math"].includes(p.minigame_type) ||
          !Number.isSafeInteger(p.difficulty) || p.difficulty < 1 || p.difficulty > 3 ||
          !Array.isArray(p.tasks) || p.tasks.length < 1 || p.tasks.length > 20 || p.tasks.some(task => typeof task !== "string" || !task.trim() || task.length > 180))
        return "Los datos de una profesión no son válidos.";
    }
  }
  if (rpg.missions !== undefined) {
    if (!Array.isArray(rpg.missions) || rpg.missions.length > 500) return "El catálogo admite entre 1 y 500 misiones RPG.";
    const keys = new Set();
    const objectives = new Set(["fishing","mining","exploration","woodcutting","crafting","pet_adventure","profession_work","trading","club_contribution","golem_collect","hunting","messages","daily","xp_earned","level_up","voice_minutes","bump","vote","boost"]);
    const availableItems = new Set((Array.isArray(rpg.items) ? rpg.items : []).filter(item => item.active).map(item => item.item_key));
    for (const mission of rpg.missions) {
      if (!mission || !/^[a-z0-9_]{2,100}$/.test(mission.mission_key || "") || keys.has(mission.mission_key)) return "Cada misión necesita una clave única válida.";
      keys.add(mission.mission_key);
      if (typeof mission.title !== "string" || !mission.title.trim() || mission.title.length > 160 ||
          typeof mission.description !== "string" || !mission.description.trim() || mission.description.length > 500 ||
          !["daily","weekly","event","story","achievement"].includes(mission.mission_type) ||
          !objectives.has(mission.objective_type) ||
          !Number.isSafeInteger(mission.target) || mission.target < 1 || mission.target > 1000000000 ||
          !Number.isSafeInteger(mission.reward_coins) || mission.reward_coins < 0 || mission.reward_coins > 1000000000 ||
          !Number.isSafeInteger(mission.reward_xp) || mission.reward_xp < 0 || mission.reward_xp > 1000000000 ||
          typeof mission.active !== "boolean" || (mission.metadata !== undefined && (!mission.metadata || typeof mission.metadata !== "object" || Array.isArray(mission.metadata))) || !Array.isArray(mission.reward_items) || mission.reward_items.length > 20)
        return "Los datos de una misión RPG no son válidos.";
      const metadata = mission.metadata || {};
      if ((metadata.category !== undefined && (typeof metadata.category !== "string" || metadata.category.length > 60)) ||
          (metadata.secret !== undefined && typeof metadata.secret !== "boolean") ||
          (metadata.premium_only !== undefined && typeof metadata.premium_only !== "boolean") ||
          (metadata.title_reward !== undefined && (typeof metadata.title_reward !== "string" || metadata.title_reward.length > 120)) ||
          (metadata.title_key !== undefined && (typeof metadata.title_key !== "string" || !/^[a-z0-9_]{2,100}$/.test(metadata.title_key))))
        return "Los metadatos de un logro o desafío no son válidos.";
      const rewardKeys = new Set();
      for (const reward of mission.reward_items) {
        if (!reward || !availableItems.has(reward.item_key) || rewardKeys.has(reward.item_key) ||
            !Number.isSafeInteger(reward.quantity) || reward.quantity < 1 || reward.quantity > 1000000)
          return "Cada objeto de recompensa debe existir, estar activo y tener una cantidad válida.";
        rewardKeys.add(reward.item_key);
      }
      if (mission.mission_type === "event") {
        const start = Date.parse(mission.starts_at || "");
        const end = Date.parse(mission.ends_at || "");
        if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return "Las fechas del evento no son válidas.";
      } else if ((mission.starts_at && !Number.isFinite(Date.parse(mission.starts_at))) || (mission.ends_at && !Number.isFinite(Date.parse(mission.ends_at)))) {
        return "Una fecha de misión no es válida.";
      }
    }
  }
  if (rpg.bosses !== undefined) {
    if (!Array.isArray(rpg.bosses) || rpg.bosses.length > 200) return "El catálogo admite hasta 200 jefes RPG.";
    const keys = new Set();
    const availableItems = new Set((Array.isArray(rpg.items) ? rpg.items : []).filter(item => item.active && item.stackable).map(item => item.item_key));
    for (const boss of rpg.bosses) {
      if (!boss || !/^[a-z0-9_]{2,80}$/.test(boss.boss_key || "") || keys.has(boss.boss_key)) return "Cada jefe necesita una clave única válida.";
      keys.add(boss.boss_key);
      if (typeof boss.name !== "string" || !boss.name.trim() || boss.name.length > 120 ||
          typeof boss.description !== "string" || boss.description.length > 500 ||
          !Number.isSafeInteger(boss.required_level) || boss.required_level < 1 || boss.required_level > 10000 ||
          !Number.isSafeInteger(boss.max_hp) || boss.max_hp < 1 || boss.max_hp > 10000000 ||
          !Number.isSafeInteger(boss.attack_min) || boss.attack_min < 0 || boss.attack_min > 1000000 ||
          !Number.isSafeInteger(boss.attack_max) || boss.attack_max < boss.attack_min || boss.attack_max > 1000000 ||
          !Number.isSafeInteger(boss.energy_cost) || boss.energy_cost < 0 || boss.energy_cost > 1000 ||
          !Number.isSafeInteger(boss.cooldown_seconds) || boss.cooldown_seconds < 0 || boss.cooldown_seconds > 604800 ||
          !Number.isSafeInteger(boss.reward_coins) || boss.reward_coins < 0 || boss.reward_coins > 1000000000 ||
          !Number.isSafeInteger(boss.reward_xp) || boss.reward_xp < 0 || boss.reward_xp > 1000000000 ||
          typeof boss.active !== "boolean" || !Array.isArray(boss.reward_items) || boss.reward_items.length > 20)
        return "Los datos de un jefe RPG no son válidos.";
      const rewardKeys = new Set();
      for (const reward of boss.reward_items) {
        if (!reward || !availableItems.has(reward.item_key) || rewardKeys.has(reward.item_key) ||
            !Number.isSafeInteger(reward.quantity) || reward.quantity < 1 || reward.quantity > 1000000)
          return "Cada botín debe existir, estar activo y tener una cantidad válida.";
        rewardKeys.add(reward.item_key);
      }
    }
  }
  if (rpg.races !== undefined) {
    if (!Array.isArray(rpg.races) || rpg.races.length > 200) return "El catálogo admite hasta 200 circuitos RPG."; 
    const keys = new Set();
    const availableItems = new Set((Array.isArray(rpg.items) ? rpg.items : []).filter(item => item.active && item.stackable).map(item => item.item_key));
    for (const race of rpg.races) {
      if (!race || !/^[a-z0-9_]{2,80}$/.test(race.race_key || "") || keys.has(race.race_key)) return "Cada circuito necesita una clave única válida."; 
      keys.add(race.race_key);
      if (typeof race.name !== "string" || !race.name.trim() || race.name.length > 120 || typeof race.description !== "string" || race.description.length > 500 || !Number.isSafeInteger(race.required_level) || race.required_level < 1 || race.required_level > 10000 || !Number.isSafeInteger(race.energy_cost) || race.energy_cost < 0 || race.energy_cost > 1000 || !Number.isSafeInteger(race.cooldown_seconds) || race.cooldown_seconds < 0 || race.cooldown_seconds > 604800 || !Number.isSafeInteger(race.entry_fee) || race.entry_fee < 0 || race.entry_fee > 1000000000 || !Number.isSafeInteger(race.reward_coins) || race.reward_coins < 0 || race.reward_coins > 1000000000 || !Number.isSafeInteger(race.reward_xp) || race.reward_xp < 0 || race.reward_xp > 1000000000 || !Number.isSafeInteger(race.pet_bonus_percent) || race.pet_bonus_percent < 0 || race.pet_bonus_percent > 100 || typeof race.active !== "boolean" || !Array.isArray(race.reward_items) || race.reward_items.length > 20) return "Los datos de un circuito RPG no son válidos."; 
      const rewardKeys = new Set();
      for (const reward of race.reward_items) {
        if (!reward || !availableItems.has(reward.item_key) || rewardKeys.has(reward.item_key) || !Number.isSafeInteger(reward.quantity) || reward.quantity < 1 || reward.quantity > 1000000) return "Cada premio debe existir, estar activo y tener una cantidad válida."; 
        rewardKeys.add(reward.item_key);
      }
    }
  }
  if (rpg.clubs_settings !== undefined) {
    if (!rpg.clubs_settings || typeof rpg.clubs_settings !== "object" || Array.isArray(rpg.clubs_settings)) return "La configuración de Clubs RPG no es válida.";
    const s = { ...DEFAULT_CLUB_SETTINGS, ...rpg.clubs_settings };
    const ranges = { creation_cost:[0,1000000000], max_members:[2,1000], xp_per_coin_donated:[0,1000], level_xp_base:[100,100000000], bank_deposit_limit:[1,1000000000], upgrade_cost_multiplier:[1,100] };
    if (typeof s.enabled !== "boolean" || typeof s.allow_member_deposits !== "boolean" || typeof s.allow_member_withdrawals !== "boolean" || typeof s.upgrades_enabled !== "boolean") return "La configuración de Clubs RPG no es válida.";
    for (const [key,[min,max]] of Object.entries(ranges)) if (!Number.isSafeInteger(s[key]) || s[key] < min || s[key] > max) return "Ajuste de Clubs RPG no válido: " + key + ".";
  }
  if (rpg.golems_settings !== undefined) {
    if (!rpg.golems_settings || typeof rpg.golems_settings !== "object" || Array.isArray(rpg.golems_settings)) return "La configuración de Gólems RPG no es válida.";
    const s = { ...DEFAULT_GOLEM_SETTINGS, ...rpg.golems_settings };
    const ranges = { purchase_cost:[1,1000000000], max_per_user:[1,50], collection_interval_minutes:[5,10080], max_storage_per_golem:[1,1000000], maintenance_interval_hours:[1,720], maintenance_cost:[0,100000000], upgrade_base_cost:[1,100000000], max_level:[1,100] };
    if (typeof s.enabled !== "boolean" || !Array.isArray(s.allowed_activities) || !s.allowed_activities.length || s.allowed_activities.some(x => !["fishing","mining","exploration","woodcutting"].includes(x))) return "La configuración de Gólems RPG no es válida.";
    for (const [key,[min,max]] of Object.entries(ranges)) if (!Number.isSafeInteger(s[key]) || s[key] < min || s[key] > max) return "Ajuste de Gólems RPG no válido: " + key + ".";
  }
  if (rpg.pet_settings !== undefined) {
    const s = rpg.pet_settings;
    const ranges = {egg_price:[1,1000000000],food_price:[1,1000000000],xp_per_level:[1,1000000],care_hunger_reduction:[1,100],care_happiness_gain:[1,100],training_xp:[1,1000000],training_cooldown_seconds:[60,604800],training_happiness_cost:[0,100],training_hunger_gain:[0,100],adventure_min_reward:[0,100000000],adventure_max_reward:[0,100000000],adventure_xp:[0,1000000],adventure_cooldown_seconds:[60,604800],adventure_hunger_cost:[0,100],adventure_happiness_gain:[0,100],adventure_max_hunger:[0,100],adventure_min_happiness:[0,100]};
    for (const [key,[min,max]] of Object.entries(ranges)) if (!Number.isSafeInteger(s?.[key]) || s[key]<min || s[key]>max) return "Ajuste de mascotas RPG no válido: "+key+".";
    if (s.adventure_min_reward>s.adventure_max_reward) return "La recompensa mínima de aventura no puede superar la máxima.";
  }
  if (rpg.zones !== undefined) {
    if (!Array.isArray(rpg.zones) || rpg.zones.length > 200) return "El gestor de zonas admite hasta 200 zonas.";
    const zoneKeys = new Set();
    for (const zone of rpg.zones) {
      if (!zone || typeof zone !== "object" || !/^[a-z0-9_]{2,80}$/.test(zone.location_key || "") || zoneKeys.has(zone.location_key)) return "Cada zona necesita una clave única válida.";
      zoneKeys.add(zone.location_key);
      if (typeof zone.name !== "string" || !zone.name.trim() || zone.name.length > 120 || typeof zone.description !== "string" || zone.description.length > 500) return "El nombre o la descripción de una zona no son válidos.";
      if (!["fishing","mining","exploration","woodcutting","hunting"].includes(zone.activity_type)) return "El tipo de actividad de una zona no es válido.";
      if (!Number.isSafeInteger(zone.required_level) || zone.required_level < 1 || zone.required_level > 10000 || !Number.isSafeInteger(zone.energy_cost) || zone.energy_cost < 0 || zone.energy_cost > 1000 || !Number.isSafeInteger(zone.cooldown_seconds) || zone.cooldown_seconds < 0 || zone.cooldown_seconds > 86400 || typeof zone.active !== "boolean") return "Los requisitos de nivel, energía, cooldown o estado de una zona no son válidos.";
      if (typeof zone.prerequisite_location_key !== "string" || zone.prerequisite_location_key.length > 80 || typeof zone.required_tool_key !== "string" || zone.required_tool_key.length > 80) return "Los requisitos de zona o herramienta no son válidos.";
    }
    for (const zone of rpg.zones) if (zone.prerequisite_location_key && !zoneKeys.has(zone.prerequisite_location_key)) return "Una zona requiere otra zona que no está incluida en el catálogo.";
  }
  for (const key of RPG_ACTIVITIES) {
    const setting = rpg.activities[key];
    if (!setting || typeof setting !== "object" || typeof setting.enabled !== "boolean" ||
        !Number.isSafeInteger(setting.cooldown_seconds) || setting.cooldown_seconds < 0 || setting.cooldown_seconds > 86400 ||
        !Number.isSafeInteger(setting.reward_xp) || setting.reward_xp < 0 || setting.reward_xp > 1000000)
      return "La configuración RPG de " + key + " no es válida.";
  }
  const roleSalaries = body.role_salaries || [];
  if (!Array.isArray(roleSalaries) || roleSalaries.length > 100) return "Puedes configurar hasta 100 salarios por servidor.";
  const salaryRoles = new Set();
  for (const salary of roleSalaries) {
    if (!salary || typeof salary.role_id !== "string" || !/^\d{17,20}$/.test(salary.role_id)) return "Cada salario necesita un ID de rol válido.";
    if (salaryRoles.has(salary.role_id)) return "No puedes repetir roles en los salarios.";
    salaryRoles.add(salary.role_id);
    if (!Number.isSafeInteger(salary.amount) || salary.amount < 1 || salary.amount > 10000000 || typeof salary.enabled !== "boolean") return "Cada salario debe tener una cantidad entre 1 y 10.000.000 monedas y un estado válido.";
  }
  const robbery = body.robbery || { success_chance_percent: 50, cooldown_minutes: 60, max_amount: 5000, fine_percent: 25 };
  const activityRewards = body.activity_rewards || {
    chat: { enabled: true, reward: 5, cooldown_seconds: 60, daily_limit: 300 },
    voice: { enabled: true, reward: 10, interval_minutes: 10, daily_limit: 300 }
  };
  const chatReward = activityRewards.chat || {};
  const voiceReward = activityRewards.voice || {};
  if (typeof chatReward.enabled !== "boolean" || !Number.isSafeInteger(chatReward.reward) || chatReward.reward < 1 || chatReward.reward > 10000 ||
      !Number.isSafeInteger(chatReward.cooldown_seconds) || chatReward.cooldown_seconds < 15 || chatReward.cooldown_seconds > 3600 ||
      !Number.isSafeInteger(chatReward.daily_limit) || chatReward.daily_limit < 1 || chatReward.daily_limit > 1000000 ||
      typeof voiceReward.enabled !== "boolean" || !Number.isSafeInteger(voiceReward.reward) || voiceReward.reward < 1 || voiceReward.reward > 10000 ||
      !Number.isSafeInteger(voiceReward.interval_minutes) || voiceReward.interval_minutes < 5 || voiceReward.interval_minutes > 120 ||
      !Number.isSafeInteger(voiceReward.daily_limit) || voiceReward.daily_limit < 1 || voiceReward.daily_limit > 1000000)
    return "La configuración de recompensas por actividad no es válida.";
  const activities = body.activities || {};
  if (!activities || typeof activities !== "object" || Array.isArray(activities)) return "La configuración de mensajes de actividad no es válida.";
  for (const command of ["work", "crime", "slut"]) {
    const messages = activities[command] || {};
    if (!messages || typeof messages !== "object" || Array.isArray(messages)) return "Los mensajes de " + command + " no son válidos.";
    for (const key of ["success", "failure"]) {
      if (messages[key] !== undefined) {
        const list = Array.isArray(messages[key]) ? messages[key] : [messages[key]];
        const nonEmpty = list.filter(message => typeof message === "string" && message.trim());
        if (!nonEmpty.length || nonEmpty.length > 20 || nonEmpty.some(message => message.length > 1500))
          return "Cada resultado debe contener entre 1 y 20 mensajes de hasta 1.500 caracteres cada uno.";
      }
    }
  }
  if (!Number.isSafeInteger(robbery.success_chance_percent) || robbery.success_chance_percent < 1 || robbery.success_chance_percent > 100) return "La probabilidad de éxito debe estar entre 1 y 100 %.";
  if (!Number.isSafeInteger(robbery.cooldown_minutes) || robbery.cooldown_minutes < 1 || robbery.cooldown_minutes > 10080) return "El cooldown debe estar entre 1 y 10.080 minutos.";
  if (!Number.isSafeInteger(robbery.max_amount) || robbery.max_amount < 1 || robbery.max_amount > 1000000000) return "El límite máximo debe estar entre 1 y 1.000.000.000 monedas.";
  if (!Number.isSafeInteger(robbery.fine_percent) || robbery.fine_percent < 1 || robbery.fine_percent > 100) return "La multa debe estar entre 1 y 100 %.";
  return null;
}

export async function onRequestGet({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  const [raw, globalZonesRaw, globalItemsRaw, globalRecipesRaw, globalPetsRaw, globalPetSettingsRaw, globalProfessionsRaw, globalMissionsRaw, globalBossesRaw, globalRacesRaw] = await Promise.all([controlKv(env, "AUTH_SESSIONS").get(PREFIX + guildId), controlKv(env, "AUTH_SESSIONS").get(RPG_ZONES_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_ITEMS_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_RECIPES_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_PETS_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_PET_SETTINGS_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_PROFESSIONS_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_MISSIONS_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_BOSSES_KEY), controlKv(env, "AUTH_SESSIONS").get(RPG_RACES_KEY)]);
  let globalZones = null;
  if (globalZonesRaw) { try { globalZones = JSON.parse(globalZonesRaw); } catch { return json({ error: "El catálogo global de zonas no es válido." }, 500); } }
  let globalItems = null;
  if (globalItemsRaw) { try { globalItems = JSON.parse(globalItemsRaw); } catch { return json({ error: "El catálogo global de objetos RPG no es válido." }, 500); } }
  let globalRecipes = null;
  if (globalRecipesRaw) { try { globalRecipes = JSON.parse(globalRecipesRaw); } catch { return json({ error: "El catálogo global de recetas RPG no es válido." }, 500); } }
  let globalPets = null;
  if (globalPetsRaw) { try { globalPets = JSON.parse(globalPetsRaw); } catch { return json({ error: "El catálogo global de mascotas RPG no es válido." }, 500); } }
  let globalPetSettings = null;
  if (globalPetSettingsRaw) { try { globalPetSettings = JSON.parse(globalPetSettingsRaw); } catch { return json({ error: "Los ajustes globales de mascotas RPG no son válidos." }, 500); } }
  let globalProfessions = null;
  if (globalProfessionsRaw) { try { globalProfessions = JSON.parse(globalProfessionsRaw); } catch { return json({ error: "El catálogo global de profesiones RPG no es válido." }, 500); } }
  let globalMissions = null;
  if (globalMissionsRaw) { try { globalMissions = JSON.parse(globalMissionsRaw); } catch { return json({ error: "El catálogo global de misiones RPG no es válido." }, 500); } }
  let globalBosses = null;
  if (globalBossesRaw) { try { globalBosses = JSON.parse(globalBossesRaw); } catch { return json({ error: "El catálogo global de jefes RPG no es válido." }, 500); } }
  let globalRaces = null;
  if (globalRacesRaw) { try { globalRaces = JSON.parse(globalRacesRaw); } catch { return json({ error: "El catálogo global de carreras RPG no es válido." }, 500); } }
  const canManageGlobalRpgCatalogs = Boolean(env.NEXUS_OWNER_DISCORD_ID && access.session.user?.id === env.NEXUS_OWNER_DISCORD_ID);
  if (!raw) return json({ guildId, items: [], robbery: { success_chance_percent: 50, cooldown_minutes: 60, max_amount: 5000, fine_percent: 25 }, activities: {}, rpg: { ...DEFAULT_RPG, zones: globalZones, items: globalItems, recipes: globalRecipes, pets: globalPets, pet_settings: globalPetSettings, professions: globalProfessions, missions: globalMissions, bosses: globalBosses, races: globalRaces }, can_manage_global_rpg_catalogs: canManageGlobalRpgCatalogs, activity_rewards: { chat: { enabled: true, reward: 5, cooldown_seconds: 60, daily_limit: 300 }, voice: { enabled: true, reward: 10, interval_minutes: 10, daily_limit: 300 } }, role_salaries: [], updatedAt: null });
  try { const saved = JSON.parse(raw); return json({ ...saved, can_manage_global_rpg_catalogs: canManageGlobalRpgCatalogs, rpg: { ...(saved.rpg || DEFAULT_RPG), zones: globalZones, items: globalItems, recipes: globalRecipes, pets: globalPets, pet_settings: globalPetSettings, professions: globalProfessions, missions: globalMissions, bosses: globalBosses, races: globalRaces } }); } catch { return json({ error: "El catálogo guardado no es válido." }, 500); }
}

export async function onRequestPut({ request, env, params }) {
  const guildId = params.guildId;
  if (!/^\d{17,20}$/.test(guildId || "")) return json({ error: "ID de servidor no válido." }, 400);
  const access = await authorizeGuild(request, env, guildId);
  if (access.error) return access.error;
  let body;
  try { body = await request.json(); } catch { return json({ error: "El cuerpo debe ser JSON válido." }, 400); }
  const error = validate(body);
  if (error) return json({ error }, 400);
  const robbery = body.robbery || { success_chance_percent: 50, cooldown_minutes: 60, max_amount: 5000, fine_percent: 25 };
  const activityRewards = body.activity_rewards || { chat: { enabled: true, reward: 5, cooldown_seconds: 60, daily_limit: 300 }, voice: { enabled: true, reward: 10, interval_minutes: 10, daily_limit: 300 } };
  const chatReward = activityRewards.chat || {};
  const voiceReward = activityRewards.voice || {};
  const role_salaries = (body.role_salaries || []).map(salary => ({ role_id: salary.role_id, amount: salary.amount, enabled: salary.enabled }));
  const activities = Object.fromEntries(["work", "crime", "slut"].map(command => [
    command,
    Object.fromEntries(["success", "failure"].map(result => {
      const value = body.activities?.[command]?.[result];
      return [result, (Array.isArray(value) ? value : typeof value === "string" ? [value] : []).filter(message => typeof message === "string" && message.trim())];
    }))
  ]));
  const activity_rewards = {
    chat: { enabled: chatReward.enabled, reward: chatReward.reward, cooldown_seconds: chatReward.cooldown_seconds, daily_limit: chatReward.daily_limit },
    voice: { enabled: voiceReward.enabled, reward: voiceReward.reward, interval_minutes: voiceReward.interval_minutes, daily_limit: voiceReward.daily_limit }
  };
  const rpg = body.rpg || DEFAULT_RPG;
  const canManageGlobalRpgCatalogs = Boolean(env.NEXUS_OWNER_DISCORD_ID && access.session.user?.id === env.NEXUS_OWNER_DISCORD_ID);
  let rpgZones = rpg.zones || [];
  let rpgItems = rpg.items || [];
  let rpgRecipes = rpg.recipes || [];
  let rpgPets = rpg.pets || [];
  let rpgPetSettings = rpg.pet_settings || null;
  let rpgProfessions = rpg.professions || [];
  let rpgMissions = rpg.missions || [];
  let rpgBosses = rpg.bosses || [];
  let rpgRaces = rpg.races || [];
  const rpgMarketSettings = { ...DEFAULT_MARKET_SETTINGS, ...(rpg.market_settings || {}) };
  const rpgClubsSettings = { ...DEFAULT_CLUB_SETTINGS, ...(rpg.clubs_settings || {}) };
  const rpgGolemsSettings = { ...DEFAULT_GOLEM_SETTINGS, ...(rpg.golems_settings || {}) };
  if (canManageGlobalRpgCatalogs) {
    await Promise.all([controlKv(env, "AUTH_SESSIONS").put(RPG_ZONES_KEY, JSON.stringify(rpgZones)), controlKv(env, "AUTH_SESSIONS").put(RPG_ITEMS_KEY, JSON.stringify(rpgItems)), controlKv(env, "AUTH_SESSIONS").put(RPG_RECIPES_KEY, JSON.stringify(rpgRecipes)), controlKv(env, "AUTH_SESSIONS").put(RPG_PETS_KEY, JSON.stringify(rpgPets)), controlKv(env, "AUTH_SESSIONS").put(RPG_PROFESSIONS_KEY, JSON.stringify(rpgProfessions)), controlKv(env, "AUTH_SESSIONS").put(RPG_MISSIONS_KEY, JSON.stringify(rpgMissions)), controlKv(env, "AUTH_SESSIONS").put(RPG_BOSSES_KEY, JSON.stringify(rpgBosses)), controlKv(env, "AUTH_SESSIONS").put(RPG_RACES_KEY, JSON.stringify(rpgRaces)), ...(rpgPetSettings ? [controlKv(env, "AUTH_SESSIONS").put(RPG_PET_SETTINGS_KEY, JSON.stringify(rpgPetSettings))] : [])]);
  } else {
    const [zonesRaw,itemsRaw,recipesRaw,petsRaw,petSettingsRaw,professionsRaw,missionsRaw,bossesRaw,racesRaw] = await Promise.all([controlKv(env, "AUTH_SESSIONS").get(RPG_ZONES_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_ITEMS_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_RECIPES_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_PETS_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_PET_SETTINGS_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_PROFESSIONS_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_MISSIONS_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_BOSSES_KEY),controlKv(env, "AUTH_SESSIONS").get(RPG_RACES_KEY)]);
    const parse = (value,fallback) => { if (!value) return fallback; try { return JSON.parse(value); } catch { throw new Error("El catálogo RPG global guardado no es válido."); } };
    rpgZones=parse(zonesRaw,[]); rpgItems=parse(itemsRaw,[]); rpgRecipes=parse(recipesRaw,[]); rpgPets=parse(petsRaw,[]); rpgPetSettings=parse(petSettingsRaw,null); rpgProfessions=parse(professionsRaw,[]); rpgMissions=parse(missionsRaw,[]); rpgBosses=parse(bossesRaw,[]); rpgRaces=parse(racesRaw,[]);
  }
  const saved = { guildId, items: body.items, robbery, activities, rpg: { enabled: rpg.enabled, activities: rpg.activities, market_settings: rpgMarketSettings, clubs_settings: rpgClubsSettings, golems_settings: rpgGolemsSettings }, activity_rewards, role_salaries, updatedAt: new Date().toISOString() };
  await controlKv(env, "AUTH_SESSIONS").put(PREFIX + guildId, JSON.stringify(saved));
  return json({ success: true, ...saved, can_manage_global_rpg_catalogs: canManageGlobalRpgCatalogs, rpg: { ...saved.rpg, zones: rpgZones, items: rpgItems, recipes: rpgRecipes, pets: rpgPets, pet_settings: rpgPetSettings, professions: rpgProfessions, missions: rpgMissions, bosses: rpgBosses, races: rpgRaces, market_settings: rpgMarketSettings, clubs_settings: rpgClubsSettings, golems_settings: rpgGolemsSettings } });
}
