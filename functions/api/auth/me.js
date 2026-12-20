import { getSession, json } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const session = await getSession(request, env);
    if (!session) return json({ authenticated: false, user: null });
    return json({ authenticated: true, user: session.user });
  } catch (error) {
    console.error("[AUTH_ME] No se pudo comprobar la sesión:", error);
    return json({
      authenticated: false,
      user: null,
      error: "session_store_unavailable",
      message: "El almacén de sesiones no está disponible temporalmente. Inténtalo de nuevo más tarde.",
    }, 503);
  }
}
