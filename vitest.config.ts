import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
    // "server-only" lanza error fuera de Next; en tests se reemplaza por un módulo vacío.
    alias: { "server-only": new URL("./tests/server-only.ts", import.meta.url).pathname },
  },
});
