CREATE TABLE IF NOT EXISTS web_analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  event_date TEXT NOT NULL,
  page_path TEXT NOT NULL,
  referrer_host TEXT,
  device_type TEXT NOT NULL DEFAULT 'unknown',
  country_code TEXT,
  visitor_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_web_analytics_date ON web_analytics_events(event_date);
CREATE INDEX IF NOT EXISTS idx_web_analytics_path ON web_analytics_events(page_path);
CREATE INDEX IF NOT EXISTS idx_web_analytics_country ON web_analytics_events(country_code);
CREATE INDEX IF NOT EXISTS idx_web_analytics_visitor ON web_analytics_events(visitor_hash);
