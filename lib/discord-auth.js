
import { getDatabase } from "./db.js";
import { readSession } from "./session.js";

const CACHE_DURATION_SECONDS = 30;
const MAX_RETRY_WAIT_MS = 5000;
const RETRY_BUFFER_MS = 250;

async function getTokenHash(accessToken) {
  const data = new TextEncoder().encode(accessToken);
  const digest = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hasManagePermission(guild) {
  if (guild.owner) return true;

  try {
    const permissions = BigInt(guild.permissions || "0");

    return (
      (permissions & 0x8n) === 0x8n ||
      (permissions & 0x20n) === 0x20n
    );
  } catch {
    return false;
  }
}

async function ensureCacheTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS discord_guild_auth_cache (
      token_hash TEXT PRIMARY KEY,
      guilds JSONB NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function readCache(client, tokenHash) {
  const result = await client.query(
    `SELECT guilds
     FROM discord_guild_auth_cache
     WHERE token_hash = $1
       AND expires_at > NOW()`,
    [tokenHash]
  );

  return result.rows[0]?.guilds ?? null;
}

async function saveCache(client, tokenHash, guilds) {
  await client.query(
    `INSERT INTO discord_guild_auth_cache
       (token_hash, guilds, expires_at, created_at)
     VALUES ($1, $2::jsonb, NOW() + ($3 * INTERVAL '1 second'), NOW())
     ON CONFLICT (token_hash)
     DO UPDATE SET
       guilds = EXCLUDED.guilds,
       expires_at = EXCLUDED.expires_at,
       created_at = NOW()`,
    [
      tokenHash,
      JSON.stringify(guilds),
      CACHE_DURATION_SECONDS
    ]
  );
}

function getRetryAfter(response, responseText) {
  let retryAfter = 0;

  try {
    const body = JSON.parse(responseText);

    if (Number.isFinite(Number(body.retry_after))) {
      retryAfter = Number(body.retry_after);
    }
  } catch {
    // Se utiliza la cabecera si el cuerpo no contiene JSON válido.
  }

  const header = Number(response.headers.get("Retry-After") || 0);

  if (Number.isFinite(header) && header > retryAfter) {
    retryAfter = header;
  }

  return Math.max(0, retryAfter);
}

async function fetchDiscordGuilds(accessToken) {
  const makeRequest = async () => {
    const response = await fetch(
      "https://discord.com/api/users/@me/guilds",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const responseText = await response.text();

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        response: responseText,
        retryAfter: getRetryAfter(response, responseText)
      };
    }

    let guilds;

    try {
      guilds = JSON.parse(responseText);
    } catch {
      return {
        success: false,
        status: 502,
        response: "Discord devolvió una respuesta JSON no válida."
      };
    }

    if (!Array.isArray(guilds)) {
      return {
        success: false,
        status: 502,
        response: "La respuesta de Discord no contiene una lista de servidores."
      };
    }

    return {
      success: true,
      guilds
    };
  };

  let result = await makeRequest();

  if (
    !result.success &&
    result.status === 429 &&
    result.retryAfter > 0 &&
    result.retryAfter * 1000 <= MAX_RETRY_WAIT_MS
  ) {
    const waitMs =
      Math.ceil(result.retryAfter * 1000) + RETRY_BUFFER_MS;

    await new Promise(resolve => setTimeout(resolve, waitMs));

    result = await makeRequest();
  }

  return result;
}

export async function authorizeGuild(request, env, guildId) {
  const session = await readSession(request, env);

  if (!session?.user || !session?.accessToken) {
    return {
      success: false,
      status: 401,
      error: "Debes iniciar sesión con Discord."
    };
  }

  let client;

  try {
    const tokenHash = await getTokenHash(session.accessToken);

    client = getDatabase(env);
    await client.connect();

    await ensureCacheTable(client);

    let guilds = await readCache(client, tokenHash);

    if (!guilds) {
      await client.query(
        `SELECT pg_advisory_lock(hashtextextended($1, 0))`,
        [tokenHash]
      );

      try {
        guilds = await readCache(client, tokenHash);

        if (!guilds) {
          const discord = await fetchDiscordGuilds(
            session.accessToken
          );

          if (!discord.success) {
            return {
              success: false,
              status: discord.status,
              error: discord.status === 429
                ? "Discord está limitando temporalmente las consultas. Inténtalo de nuevo en unos segundos."
                : "No se pudieron verificar tus servidores de Discord.",
              discordStatus: discord.status,
              discordResponse: discord.response,
              retryAfter: discord.retryAfter || undefined
            };
          }

          guilds = discord.guilds;

          await saveCache(client, tokenHash, guilds);
        }
      } finally {
        await client.query(
          `SELECT pg_advisory_unlock(hashtextextended($1, 0))`,
          [tokenHash]
        );
      }
    }

    const guild = guilds.find(
      item => item.id === guildId
    );

    if (!guild || !hasManagePermission(guild)) {
      return {
        success: false,
        status: 403,
        error: "No tienes permisos para gestionar este servidor."
      };
    }

    return {
      success: true,
      session,
      guild
    };

  } catch (error) {
    console.error("Error en autorización de Discord:", error);

    return {
      success: false,
      status: 500,
      error: "No se pudo comprobar el acceso al servidor."
    };

  } finally {
    if (client) {
      try {
        await client.end();
      } catch (error) {
        console.error(
          "Error cerrando conexión de autorización:",
          error
        );
      }
    }
  }
}
