import { getSession, json } from "../../_lib/auth.js";
const OWNER_ERROR = "No tienes permiso para acceder a NEXUS WEB ANALYTICS.";
async function requireOwner(request, env) {
  const session = await getSession(request, env);
  if (!session) return { response: json({ error: "Inicia sesión con Discord." }, 401) };
  if (!env.NEXUS_OWNER_DISCORD_ID || session.user?.id !== env.NEXUS_OWNER_DISCORD_ID) return { response: json({ error: OWNER_ERROR }, 403) };
  return { session };
}
export async function onRequestGet({ request, env }) {
  const auth = await requireOwner(request, env);
  if (auth.response) return auth.response;
  if (!env.NEXUS_ANALYTICS) return json({ authorized: true, configured: false, message: "Falta vincular la base de datos D1 NEXUS_ANALYTICS." }, 200);
  const requestedDays = Number(new URL(request.url).searchParams.get("days") || 30);
  const days = [1, 7, 30, 365].includes(requestedDays) ? requestedDays : 30;
  const offset = -(days - 1);
  const modifier = `${offset} days`;
  const previousOffset = -(days * 2 - 1);
  const previousModifier = `${previousOffset} days`;
  if (new URL(request.url).searchParams.get("format") === "csv") {
    try {
      const rows = await env.NEXUS_ANALYTICS.prepare("SELECT event_date AS date, page_path AS page, COALESCE(referrer_host, 'Direct') AS source, device_type AS device, COALESCE(country_code, 'Unknown') AS country FROM web_analytics_events WHERE event_date >= date('now', ?) ORDER BY occurred_at DESC").bind(modifier).all();
      const escapeCsv = (value) => {
        const text = String(value ?? "");
        return /[",\\r\\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
      };
      const lines = [["date","page","source","device","country"], ...(rows.results ?? []).map(row => [row.date,row.page,row.source,row.device,row.country])];
      const csv = "\\uFEFF" + lines.map(line => line.map(escapeCsv).join(",")).join("\\r\\n");
      return new Response(csv, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="nexus-web-analytics-${days}-days.csv"`, "Cache-Control": "no-store" } });
    } catch (error) {
      console.error("[NEXUS WEB ANALYTICS] Error al exportar CSV:",error?.stack||error?.message||error);
      return json({error:"No se pudo exportar el informe."},503);
    }
  }
  try {
    const [totals,today,uniqueVisitors,todayUniqueVisitors,periodTotals,previousTotals,pages,countries,referrers,devices,trend] = await Promise.all([
      env.NEXUS_ANALYTICS.prepare("SELECT COUNT(*) AS pageViews FROM web_analytics_events").first(),
      env.NEXUS_ANALYTICS.prepare("SELECT COUNT(*) AS pageViews FROM web_analytics_events WHERE event_date = date('now')").first(),
      env.NEXUS_ANALYTICS.prepare("SELECT COUNT(DISTINCT visitor_hash) AS visitors FROM web_analytics_events").first(),
      env.NEXUS_ANALYTICS.prepare("SELECT COUNT(DISTINCT visitor_hash) AS visitors FROM web_analytics_events WHERE event_date = date('now')").first(),
      env.NEXUS_ANALYTICS.prepare("SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors FROM web_analytics_events WHERE event_date >= date('now', ?)").bind(modifier).first(),
      env.NEXUS_ANALYTICS.prepare("SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors FROM web_analytics_events WHERE event_date >= date('now', ?) AND event_date < date('now', ?)").bind(previousModifier, modifier).first(),
      env.NEXUS_ANALYTICS.prepare("SELECT page_path AS path, COUNT(*) AS views FROM web_analytics_events WHERE event_date >= date('now', ?) GROUP BY page_path ORDER BY views DESC LIMIT 10").bind(modifier).all(),
      env.NEXUS_ANALYTICS.prepare("SELECT COALESCE(country_code, 'Unknown') AS country, COUNT(*) AS views FROM web_analytics_events WHERE event_date >= date('now', ?) GROUP BY country_code ORDER BY views DESC LIMIT 10").bind(modifier).all(),
      env.NEXUS_ANALYTICS.prepare("SELECT COALESCE(referrer_host, 'Direct') AS source, COUNT(*) AS views FROM web_analytics_events WHERE event_date >= date('now', ?) GROUP BY referrer_host ORDER BY views DESC LIMIT 10").bind(modifier).all(),
      env.NEXUS_ANALYTICS.prepare("SELECT device_type AS device, COUNT(*) AS views FROM web_analytics_events WHERE event_date >= date('now', ?) GROUP BY device_type ORDER BY views DESC").bind(modifier).all(),
      env.NEXUS_ANALYTICS.prepare("SELECT event_date AS date, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors FROM web_analytics_events WHERE event_date >= date('now', ?) GROUP BY event_date ORDER BY event_date").bind(modifier).all()
    ]);
    const percentChange = (current, previous) => previous > 0 ? Math.round(((current - previous) / previous) * 1000) / 10 : null;
    return json({ authorized:true, configured:true, rangeDays:days,
      totals:{pageViews:totals?.pageViews??0,today:today?.pageViews??0,uniqueVisitors:uniqueVisitors?.visitors??0,todayUniqueVisitors:todayUniqueVisitors?.visitors??0,periodViews:periodTotals?.views??0,periodVisitors:periodTotals?.visitors??0},
      comparison:{previousViews:previousTotals?.views??0,previousVisitors:previousTotals?.visitors??0,viewsChangePercent:percentChange(periodTotals?.views??0,previousTotals?.views??0),visitorsChangePercent:percentChange(periodTotals?.visitors??0,previousTotals?.visitors??0)},
      pages:pages.results??[],countries:countries.results??[],referrers:referrers.results??[],devices:devices.results??[],trend:trend.results??[] });
  } catch(error) {
    console.error("[NEXUS WEB ANALYTICS] Error al consultar D1:",error?.stack||error?.message||error);
    return json({error:"No se pudieron consultar las estadísticas."},503);
  }
}