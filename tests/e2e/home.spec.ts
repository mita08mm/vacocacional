import { expect, test } from "@playwright/test";

test("la página de inicio lleva al banco de pruebas", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/pruebas$/);
  await expect(page).toHaveTitle(/Gabinete Psicopedagógico/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Banco de pruebas" }),
  ).toBeVisible();
});

test("el endpoint de salud responde", async ({ request }) => {
  const response = await request.get("/api/health");
  expect([200, 503]).toContain(response.status());
  const body = await response.json();
  expect(body).toHaveProperty("database");
});
