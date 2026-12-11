import { Client } from "pg";

export function getDatabase(env) {
  if (!env.HYPERDRIVE?.connectionString) {
    throw new Error("No se ha encontrado la conexión HYPERDRIVE.");
  }

  return new Client({
    connectionString: env.HYPERDRIVE.connectionString
  });
}
