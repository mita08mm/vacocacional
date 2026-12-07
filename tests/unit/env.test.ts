import { describe, expect, it } from "vitest";

import { serverEnvSchema } from "@/backend/config/env";

describe("serverEnvSchema", () => {
  it("acepta una URL de PostgreSQL válida", () => {
    const result = serverEnvSchema.safeParse({
      DATABASE_URL: "postgres://user:pass@localhost:5432/vocacional",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza una URL que no es de PostgreSQL", () => {
    const result = serverEnvSchema.safeParse({
      DATABASE_URL: "mysql://user:pass@localhost:3306/vocacional",
    });
    expect(result.success).toBe(false);
  });
});
