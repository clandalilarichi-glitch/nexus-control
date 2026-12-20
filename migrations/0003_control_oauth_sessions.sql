-- Sesiones OAuth de NEXUS CONTROL en la Neon compartida con NEXUS BOT.
-- Ejecutar solo después de verificar backup y conexión a la base correcta.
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
