export async function onRequestGet() {
  return Response.json({
    success: true,
    name: "NEXUS CONTROL",
    status: "online",
    message: "Backend de Cloudflare funcionando correctamente"
  });
}
