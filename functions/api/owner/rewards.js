import { getSession, json } from "../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "Inicia sesión con Discord." }, 401);

  const ownerId = env.NEXUS_OWNER_DISCORD_ID;
  if (!ownerId || session.user?.id !== ownerId) {
    return json({ error: "No tienes permiso para acceder a la administración de NEXUS REWARDS." }, 403);
  }

  return json({
    authorized: true,
    program: "NEXUS REWARDS",
    sections: ["growth", "loyalty", "events", "community", "history"],
    prizeDeliveryEnabled: false,
    drawsEnabled: false,
    message: "Panel privado preparado. Las entregas y los sorteos siguen desactivados."
  });
}
