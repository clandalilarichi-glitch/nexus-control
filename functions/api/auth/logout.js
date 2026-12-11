import { clearCookie, getSession, json, SESSION_COOKIE } from "../../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  const session = await getSession(request, env);
  if (session && env.AUTH_SESSIONS) await env.AUTH_SESSIONS.delete(`session:${session.sessionId}`);
  return json({ ok: true }, 200, { "Set-Cookie": clearCookie(SESSION_COOKIE) });
}
