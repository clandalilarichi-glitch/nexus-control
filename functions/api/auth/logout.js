
import { clearSessionCookie } from "../../../lib/session.js";

export async function onRequestPost() {
  return Response.json(
    {
      success: true,
      message: "Sesión cerrada correctamente."
    },
    {
      headers: {
        "Set-Cookie": clearSessionCookie(),
        "Cache-Control": "no-store"
      }
    }
  );
}
