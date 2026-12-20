import { getSession, json } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const session = await getSession(request, env);
    if (!session) return json({ authenticated: false, user: null });
    return json({ authenticated: true, user: session.user });
  } catch (error) {
    console.error("[AUTH_ME] No se pudo comprobar la sesión:", error instanceof Error ? error.message : "error");
    return json({ authenticated: false, user: null, error: "No se pudo comprobar la sesión. Inténtalo de nuevo." }, 503);
  }
}
