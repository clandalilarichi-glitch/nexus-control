-- NEXUS unified storage: additive PostgreSQL foundation.
-- Apply only to a staging database first. Do not execute against production
-- until the existing Neon schema and backup have been verified.

CREATE TABLE IF NOT EXISTS control_kv_records (
  namespace TEXT NOT NULL,
  record_key TEXT NOT NULL,
  value JSONB NOT NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (namespace, record_key)
);

CREATE INDEX IF NOT EXISTS idx_control_kv_records_expiry
  ON control_kv_records (expires_at)
  WHERE expires_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_control_kv_records_namespace_updated
  ON control_kv_records (namespace, updated_at DESC);

-- OAuth tokens must be encrypted by the application before insertion.
-- Never place plaintext access_token or refresh_token in this table.
CREATE TABLE IF NOT EXISTS control_oauth_sessions (
  session_id TEXT PRIMARY KEY,
  discord_user_id VARCHAR(20) NOT NULL,
  user_data JSONB NOT NULL DEFAULT '{}'::JSONB,
  access_token_ciphertext TEXT,
  refresh_token_ciphertext TEXT,
  token_expires_at TIMESTAMPTZ,
  encryption_key_version TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_control_oauth_sessions_expiry
  ON control_oauth_sessions (expires_at);

CREATE INDEX IF NOT EXISTS idx_control_oauth_sessions_user
  ON control_oauth_sessions (discord_user_id);

-- Durable Top.gg event queue. event_id is the idempotency key.
CREATE TABLE IF NOT EXISTS control_topgg_vote_events (
  event_id TEXT PRIMARY KEY,
  user_id VARCHAR(20),
  vote_type TEXT NOT NULL DEFAULT 'upvote',
  is_weekend BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error TEXT,
  received_at TIMESTAMPTZ NOT NULL,
  processed_at TIMESTAMPTZ,
  trace_id TEXT,
  result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_control_topgg_events_pending
  ON control_topgg_vote_events (received_at, event_id)
  WHERE status IN ('pending', 'processing');

CREATE INDEX IF NOT EXISTS idx_control_topgg_events_user_received
  ON control_topgg_vote_events (user_id, received_at DESC);

-- PostgreSQL equivalent of D1 web_analytics_events.
-- visitor_hash remains pseudonymous and must have a documented retention policy.
CREATE TABLE IF NOT EXISTS web_analytics_events (
  id BIGSERIAL PRIMARY KEY,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event_date DATE NOT NULL,
  page_path VARCHAR(180) NOT NULL,
  referrer_host VARCHAR(120),
  device_type TEXT NOT NULL DEFAULT 'unknown',
  country_code CHAR(2),
  visitor_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_web_analytics_date
  ON web_analytics_events (event_date);

CREATE INDEX IF NOT EXISTS idx_web_analytics_path_date
  ON web_analytics_events (page_path, event_date);

CREATE INDEX IF NOT EXISTS idx_web_analytics_country_date
  ON web_analytics_events (country_code, event_date);

CREATE INDEX IF NOT EXISTS idx_web_analytics_visitor_date
  ON web_analytics_events (visitor_hash, event_date);

CREATE INDEX IF NOT EXISTS idx_web_analytics_device_date
  ON web_analytics_events (device_type, event_date);

CREATE INDEX IF NOT EXISTS idx_web_analytics_referrer_date
  ON web_analytics_events (referrer_host, event_date);
