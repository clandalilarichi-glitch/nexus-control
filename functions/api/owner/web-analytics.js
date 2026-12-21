import { neon } from "@neondatabase/serverless";
import { getSession, json } from "../../_lib/auth.js";

const OWNER_ERROR = "No tienes permiso para acceder a NEXUS WEB ANALYTICS.";
async function requireOwner(request, env) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "Inicia sesión con Discord." }, 401) };
  if (!env.NEXUS_OWNER_DISCORD_ID || session.user?.id !== env.NEXUS_OWNER_DISCORD_ID) return { response: json({ error: OWNER_ERROR }, 403) };
  return { session };
}
const asNumber = (value) => Number(value || 0);
const csvEscape = (value) => {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export async function onRequestGet({ request, env }) {
  const auth = await requireOwner(request, env);
  if (auth.response) return auth.response;
  if (!env.NEON_DATABASE_URL) return json({ authorized: true, configured: false, message: "Falta configurar Neon." }, 200);
  const sql = neon(env.NEON_DATABASE_URL);
  const requestedDays = Number(new URL(request.url).searchParams.get("days") || 30);
  const days = [1, 7, 30, 365].includes(requestedDays) ? requestedDays : 30;
  const start = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const previousStart = new Date(Date.now() - (days * 2 - 1) * 86400000).toISOString().slice(0, 10);

  if (new URL(request.url).searchParams.get("format") === "csv") {
    try {
      const rows = await sql`SELECT event_date::text AS date, page_path AS page,
        COALESCE(referrer_host, 'Direct') AS source, device_type AS device,
        COALESCE(country_code, 'Unknown') AS country
        FROM control_web_analytics_events WHERE event_date >= ${start}
        ORDER BY occurred_at DESC`;
      const lines = [["date", "page", "source", "device", "country"], ...rows.map(row => [row.date, row.page, row.source, row.device, row.country])];
      const csv = "\\uFEFF" + lines.map(line => line.map(csvEscape).join(",")).join("\\r\\n");
      return new Response(csv, { status: 200, headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="nexus-web-analytics-${days}-days.csv"`,
        "Cache-Control": "no-store"
      }});
    } catch (error) {
      console.error("[NEXUS WEB ANALYTICS] Error al exportar CSV:", error?.stack || error?.message || error);
      return json({ error: "No se pudo exportar el informe." }, 503);
    }
  }

  try {
    const [totals, today, uniqueVisitors, todayUniqueVisitors, periodTotals, previousTotals, pages, countries, referrers, devices, trend] = await Promise.all([
      sql`SELECT COUNT(*) AS "pageViews" FROM control_web_analytics_events`,
      sql`SELECT COUNT(*) AS "pageViews" FROM control_web_analytics_events WHERE event_date = CURRENT_DATE`,
      sql`SELECT COUNT(DISTINCT visitor_hash) AS visitors FROM control_web_analytics_events`,
      sql`SELECT COUNT(DISTINCT visitor_hash) AS visitors FROM control_web_analytics_events WHERE event_date = CURRENT_DATE`,
      sql`SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors FROM control_web_analytics_events WHERE event_date >= ${start}`,
      sql`SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors FROM control_web_analytics_events WHERE event_date >= ${previousStart} AND event_date < ${start}`,
      sql`SELECT page_path AS path, COUNT(*) AS views FROM control_web_analytics_events WHERE event_date >= ${start} GROUP BY page_path ORDER BY views DESC LIMIT 10`,
      sql`SELECT COALESCE(country_code, 'Unknown') AS country, COUNT(*) AS views FROM control_web_analytics_events WHERE event_date >= ${start} GROUP BY country_code ORDER BY views DESC LIMIT 10`,
      sql`SELECT COALESCE(referrer_host, 'Direct') AS source, COUNT(*) AS views FROM control_web_analytics_events WHERE event_date >= ${start} GROUP BY referrer_host ORDER BY views DESC LIMIT 10`,
      sql`SELECT device_type AS device, COUNT(*) AS views FROM control_web_analytics_events WHERE event_date >= ${start} GROUP BY device_type ORDER BY views DESC`,
      sql`SELECT event_date::text AS date, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors FROM control_web_analytics_events WHERE event_date >= ${start} GROUP BY event_date ORDER BY event_date`
    ]);
    const percentChange = (current, previous) => previous > 0 ? Math.round(((current - previous) / previous) * 1000) / 10 : null;
    const currentViews = asNumber(periodTotals[0]?.views), oldViews = asNumber(previousTotals[0]?.views);
    const currentVisitors = asNumber(periodTotals[0]?.visitors), oldVisitors = asNumber(previousTotals[0]?.visitors);
    return json({
      authorized: true, configured: true, rangeDays: days,
      totals: {
        pageViews: asNumber(totals[0]?.pageViews), today: asNumber(today[0]?.pageViews),
        uniqueVisitors: asNumber(uniqueVisitors[0]?.visitors), todayUniqueVisitors: asNumber(todayUniqueVisitors[0]?.visitors),
        periodViews: currentViews, periodVisitors: currentVisitors
      },
      comparison: {
        previousViews: oldViews, previousVisitors: oldVisitors,
        viewsChangePercent: percentChange(currentViews, oldViews),
        visitorsChangePercent: percentChange(currentVisitors, oldVisitors)
      },
      pages, countries, referrers, devices, trend
    });
  } catch (error) {
    console.error("[NEXUS WEB ANALYTICS] Error al consultar Neon:", error?.stack || error?.message || error);
    return json({ error: "No se pudieron consultar las estadísticas." }, 503);
  }
}
