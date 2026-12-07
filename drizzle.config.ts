import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL no está definida (revisa .env.local)");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/backend/database/schema/index.ts",
  out: "./src/backend/database/migrations",
  dbCredentials: { url: databaseUrl },
  strict: true,
  verbose: true,
});
