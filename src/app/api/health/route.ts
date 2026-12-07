import { connection } from "next/server";

import { getHealthStatus } from "@/backend/modules/system/health.service";

export async function GET() {
  // Fuerza la ejecución en cada request (no se prerenderiza en el build).
  await connection();

  const health = await getHealthStatus();
  return Response.json(health, {
    status: health.status === "ok" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
