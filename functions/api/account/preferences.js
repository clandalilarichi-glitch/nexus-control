import { controlKv } from "../../_lib/control-kv.js";
import { getSession, json } from "../../_lib/auth.js";

const KEY_PREFIX = "user:preferences:";
const LANGUAGES = ["es", "en", "fr", "de", "it", "pt"];
const THEMES = ["nexus", "light"];

function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function normalizePreferences(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const language = LANGUAGES.includes(value.language) ? value.language : "es";
  const theme = THEMES.includes(value.theme) ? value.theme : "nexus";
  const notificationsEnabled = typeof value.notificationsEnabled === "boolean" ? value.notificationsEnabled : true;
  const selectedGuildId = typeof value.selectedGuildId === "string" && /^\\d{17,20}$/.test(value.selectedGuildId) ? value.selectedGuildId : "";
  const activity = Array.isArray(value.activity)
    ? value.activity.slice(0, 8).filter((item) =>
        item && typeof item.id === "string" && typeof item.title === "string" &&
        typeof item.detail === "string" && Number.isFinite(item.createdAt)
      ).map((item) => ({
        id: item.id.slice(0, 100),
        title: item.title.slice(0, 180),
        detail: item.detail.slice(0, 500),
        createdAt: item.createdAt,
      }))
    : [];
  const notifications = Array.isArray(value.notifications)
    ? value.notifications.slice(0, 50).filter((item) =>
        item && typeof item.id === "string" && typeof item.title === "string" &&
        typeof item.message === "string" && Number.isFinite(item.createdAt) &&
        typeof item.read === "boolean"
      ).map((item) => ({
        id: item.id.slice(0, 100),
        title: item.title.slice(0, 180),
        message: item.message.slice(0, 500),
        createdAt: item.createdAt,
        read: item.read,
      }))
    : [];
  return { language, theme, notificationsEnabled, activity, notifications, selectedGuildId, updatedAt: new Date().toISOString() };
}

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session?.user?.id) return json({ error: "Inicia sesión con Discord." }, 401);
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  try {
    const raw = await controlKv(env, "AUTH_SESSIONS").get(KEY_PREFIX + session.user.id);
    if (!raw) return json({ preferences: null });
    let preferences;
    try { preferences = normalizePreferences(JSON.parse(raw)); } catch { preferences = null; }
    return json({ preferences });
  } catch {
    return json({ error: "No se pudieron cargar tus preferencias." }, 503);
  }
}

export async function onRequestPut({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "Solicitud no válida." }, 403);
  const session = await getSession(request, env);
  if (!session?.user?.id) return json({ error: "Inicia sesión con Discord." }, 401);
  if (!env.AUTH_SESSIONS) return json({ error: "Almacenamiento no disponible." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "JSON no válido." }, 400); }
  const preferences = normalizePreferences(body);
  if (!preferences) return json({ error: "Preferencias no válidas." }, 400);
  try {
    await controlKv(env, "AUTH_SESSIONS").put(KEY_PREFIX + session.user.id, JSON.stringify(preferences));
    return json({ success: true, updatedAt: preferences.updatedAt });
  } catch {
    return json({ error: "No se pudieron guardar tus preferencias." }, 503);
  }
}
