import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { getServerEnv } from "@/backend/config/env";

import * as schema from "./schema";

type Database = ReturnType<typeof createDatabase>;

function createDatabase() {
  const client = postgres(getServerEnv().DATABASE_URL, { max: 10 });
  return drizzle({ client, schema });
}

// Reutiliza la conexión entre recargas en desarrollo (HMR).
const globalForDb = globalThis as unknown as { db?: Database };

export function getDb(): Database {
  globalForDb.db ??= createDatabase();
  return globalForDb.db;
}
