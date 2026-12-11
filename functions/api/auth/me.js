import { getSession, json } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session) return json({ authenticated: false, user: null });
  return json({ authenticated: true, user: session.user });
}
