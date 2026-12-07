import { expect, test, type Page } from "@playwright/test";

/** Abre el menú «Más acciones» de la ficha y elige una opción. */
async function masAcciones(page: Page, opcion: string) {
  await page.getByRole("button", { name: "Más acciones" }).click();
  await page.getByRole("menuitem", { name: opcion }).click();
}

// Recorre el CRUD completo contra la base de datos configurada en .env.local.
test("crear, ver, previsualizar, editar, duplicar, archivar y eliminar una prueba", async ({
  page,
}) => {
  const nombre = `Prueba e2e ${Date.now()}`;

  await page.goto("/pruebas/nueva");
  await page.getByLabel("Nombre", { exact: true }).fill(nombre);
  await page.getByLabel("Sigla").fill("E2E");

  await page.getByRole("tab", { name: /Escalas/ }).click();
  await page.getByRole("button", { name: "Agregar escala" }).click();
  await page.getByLabel("Código de la escala").fill("R");
  await page.getByLabel("Nombre de la escala").fill("Realista");

  // Agregar una sección la abre en el editor.
  await page.getByRole("button", { name: "Agregar sección" }).click();
  await page.getByRole("button", { name: /Carga rápida/ }).click();
  await page
    .getByLabel("Preguntas a agregar")
    .fill("1. Me gusta reparar motores [R]\n2. Me gusta armar muebles [R]");
  await page.getByRole("button", { name: "Agregar 2 preguntas" }).click();

  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
  await expect(
    page.getByText("Me gusta reparar motores").filter({ visible: true }),
  ).toBeVisible();

  // Vista previa: responder y verificar el puntaje.
  await page.getByRole("link", { name: "Vista previa" }).click();
  await page.getByRole("button", { name: "Comenzar" }).click();
  await page
    .getByRole("group", { name: /reparar motores/ })
    .getByLabel("Sí")
    .check();
  await page
    .getByRole("group", { name: /armar muebles/ })
    .getByLabel("Sí")
    .check();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await page.getByRole("button", { name: "Terminar" }).click();
  await expect(page.locator('dt:has-text("Respondidas") + dd')).toHaveText("2 / 2");
  await page.getByRole("link", { name: "Salir" }).click();

  // Publicar y editar.
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByText("Publicada", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Editar" }).click();
  await page.getByLabel("Sigla").fill("E2E-2");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(
    page.getByText("E2E-2", { exact: true }).filter({ visible: true }),
  ).toBeVisible();

  // Duplicar crea un borrador aparte, que se puede eliminar.
  await masAcciones(page, "Duplicar");
  await expect(
    page.getByRole("heading", { level: 1, name: `${nombre} (copia)` }),
  ).toBeVisible();
  await masAcciones(page, "Eliminar");
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page).toHaveURL(/\/pruebas$/);

  // Archivar la original.
  await page.getByRole("link", { name: nombre }).click();
  await masAcciones(page, "Archivar");
  await page.getByRole("alertdialog").getByRole("button", { name: "Archivar" }).click();
  await expect(page.getByText("Archivada", { exact: true })).toBeVisible();
  await page.goto("/pruebas?ver=archivadas");
  await expect(page.getByRole("link", { name: nombre })).toBeVisible();
});
