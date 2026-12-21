import { controlKv } from "../../_lib/control-kv.js";
import { getSession, json } from "../../_lib/auth.js";

const STATE_KEY = "rewards:admin-state";
const OWNER_ERROR = "No tienes permiso para acceder a la administración de NEXUS REWARDS.";

const DEFAULT_STATE = {
  growth: { milestones: [{ servers: 10, months: 1 }, { servers: 25, months: 2 }, { servers: 50, months: 3 }, { servers: 100, months: 6 }] },
  loyalty: { tiers: [{ months: 3, days: 15 }, { months: 6, days: 30 }, { months: 12, days: 90 }], retentionDays: 90 },
  events: [
    { id: "christmas", name: "NEXUS Christmas", dateLabel: "Diciembre", category: "special", prepared: false },
    { id: "new-year", name: "NEXUS New Year", dateLabel: "1 de enero", category: "special", prepared: false },
    { id: "easter", name: "NEXUS Easter", dateLabel: "Marzo / abril", category: "special", prepared: false },
    { id: "summer", name: "NEXUS Summer", dateLabel: "Junio / julio", category: "special", prepared: false },
    { id: "halloween", name: "NEXUS Halloween", dateLabel: "31 de octubre", category: "special", prepared: false },
    { id: "anniversary", name: "NEXUS Anniversary", dateLabel: "Fecha por confirmar", category: "special", prepared: false },
    { id: "valentine", name: "NEXUS Valentine", dateLabel: "14 de febrero", category: "community", prepared: false },
    { id: "community-day", name: "NEXUS Community Day", dateLabel: "Fecha por anunciar", category: "community", prepared: false },
    { id: "back-to-school", name: "NEXUS Back to School", dateLabel: "Septiembre", category: "community", prepared: false },
    { id: "black-friday", name: "NEXUS Black Friday", dateLabel: "Noviembre", category: "community", prepared: false }
  ],
  community: { enabled: false, notes: "" },
  history: []
};

function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

async function requireOwner(request, env) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "Inicia sesión con Discord." }, 401) };
  if (!env.NEXUS_OWNER_DISCORD_ID || session.user?.id !== env.NEXUS_OWNER_DISCORD_ID) {
    return { response: json({ error: OWNER_ERROR }, 403) };
  }
  return { session };
}

function mergeState(saved) {
  if (!saved || typeof saved !== "object") return structuredClone(DEFAULT_STATE);
  return {
    growth: DEFAULT_STATE.growth,
    loyalty: saved.loyalty && Array.isArray(saved.loyalty.tiers) ? saved.loyalty : DEFAULT_STATE.loyalty,
    events: Array.isArray(saved.events) ? DEFAULT_STATE.events.map((event) => {
      const current = saved.events.find((item) => item?.id === event.id);
      return { ...event, prepared: current?.prepared === true };
    }) : DEFAULT_STATE.events,
    community: { enabled: false, notes: typeof saved.community?.notes === "string" ? saved.community.notes.slice(0, 4000) : "" },
    history: Array.isArray(saved.history) ? saved.history.slice(0, 100) : []
  };
}

export async function onRequestGet({ request, env }) {
  const auth = await requireOwner(request, env);
  if (auth.response) return auth.response;
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  try {
    const raw = await controlKv(env, "AUTH_SESSIONS").get(STATE_KEY);
    let saved = null;
    try { saved = raw ? JSON.parse(raw) : null; } catch { saved = null; }
    return json({
      authorized: true,
      program: "NEXUS REWARDS",
      sections: ["growth", "loyalty", "events", "community", "history"],
      prizeDeliveryEnabled: false,
      drawsEnabled: false,
      state: mergeState(saved)
    });
  } catch (error) {
    console.error("[NEXUS REWARDS] No se pudo leer Rewards Admin:", error?.stack || error?.message || error);
    return json({ error: "No se pudo cargar Rewards Admin." }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "Solicitud no válida." }, 403);
  const auth = await requireOwner(request, env);
  if (auth.response) return auth.response;
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  const input = body?.state;
  if (!input || typeof input !== "object" || !input.loyalty || !Array.isArray(input.loyalty.tiers) || input.loyalty.tiers.length !== 3 || !Array.isArray(input.events) || typeof input.community?.notes !== "string") {
    return json({ error: "La configuración de Rewards Admin no es válida." }, 400);
  }

  const tiers = input.loyalty.tiers;
  const expectedMonths = [3, 6, 12];
  if (tiers.some((tier, index) => !tier || tier.months !== expectedMonths[index] || !Number.isInteger(tier.days) || tier.days < 0 || tier.days > 365) ||
      !Number.isInteger(input.loyalty.retentionDays) || input.loyalty.retentionDays < 0 || input.loyalty.retentionDays > 3650) {
    return json({ error: "Los tramos de fidelidad o la permanencia no son válidos." }, 400);
  }

  const preparedEvents = DEFAULT_STATE.events.map((event) => {
    const supplied = input.events.find((item) => item?.id === event.id);
    return { ...event, prepared: supplied?.prepared === true };
  });
  let oldState = null;
  try {
    const previous = await controlKv(env, "AUTH_SESSIONS").get(STATE_KEY);
    oldState = previous ? JSON.parse(previous) : null;
  } catch (error) {
    console.error("[NEXUS REWARDS] No se pudo leer el estado previo:", error?.stack || error?.message || error);
    return json({ error: "No se pudo leer el historial antes de guardar." }, 503);
  }
  const history = Array.isArray(oldState?.history) ? oldState.history : [];
  const changedSections = [];
  if (JSON.stringify(oldState?.loyalty) !== JSON.stringify(input.loyalty)) changedSections.push("Loyalty");
  if (JSON.stringify(oldState?.events) !== JSON.stringify(preparedEvents)) changedSections.push("Events");
  if ((oldState?.community?.notes || "") !== input.community.notes) changedSections.push("Community");
  const action = changedSections.length ? "Configuración guardada: " + changedSections.join(", ") : "Configuración revisada";
  const next = {
    growth: DEFAULT_STATE.growth,
    loyalty: { tiers: tiers.map((tier) => ({ months: tier.months, days: tier.days })), retentionDays: input.loyalty.retentionDays },
    events: preparedEvents,
    community: { enabled: false, notes: input.community.notes.slice(0, 4000) },
    history: [{ id: crypto.randomUUID(), section: changedSections.join(", ") || "Rewards Admin", action, createdAt: new Date().toISOString(), actor: auth.session.user.id }, ...history].slice(0, 100)
  };
  try {
    await controlKv(env, "AUTH_SESSIONS").put(STATE_KEY, JSON.stringify(next));
    return json({ success: true, state: next, prizeDeliveryEnabled: false, drawsEnabled: false });
  } catch (error) {
    console.error("[NEXUS REWARDS] No se pudo guardar Rewards Admin:", error?.stack || error?.message || error);
    return json({ error: "No se pudo guardar la configuración. Comprueba la cuota diaria de Cloudflare KV." }, 503);
  }
}