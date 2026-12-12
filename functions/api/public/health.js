export async function onRequestGet() {
  return new Response(JSON.stringify({
    status: "ok",
    service: "nexus-control-api",
    timestamp: new Date().toISOString()
  }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
