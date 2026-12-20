import { clearCookie, deleteSession, getSession, json, SESSION_COOKIE } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  try {
    const session = await getSession(request, env);
    if (session?.sessionId) await deleteSession(env, session.sessionId);
    return json({ ok: true }, 200, { "Set-Cookie": clearCookie(SESSION_COOKIE) });
  } catch (error) {
    console.error("[AUTH_LOGOUT] No se pudo eliminar la sesión:", error instanceof Error ? error.message : "error");
    return json({ ok: false }, 200, { "Set-Cookie": clearCookie(SESSION_COOKIE) });
  }
}
