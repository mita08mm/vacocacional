import "server-only";

import { sql } from "drizzle-orm";

import { getDb } from "@/backend/database/client";

export type HealthStatus = {
  status: "ok" | "degraded";
  database: "up" | "down";
  timestamp: string;
};

export async function getHealthStatus(): Promise<HealthStatus> {
  let database: HealthStatus["database"] = "down";

  try {
    await getDb().execute(sql`select 1`);
    database = "up";
  } catch (error) {
    // Se registra en el servidor; al cliente no se expone el detalle.
    console.error("[health] fallo de conexión a la base de datos", error);
  }

  return {
    status: database === "up" ? "ok" : "degraded",
    database,
    timestamp: new Date().toISOString(),
  };
}
