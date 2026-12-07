import { expect, test, type Page } from "@playwright/test";

const visible = (page: Page, texto: string | RegExp) =>
  page.getByText(texto).filter({ visible: true });

// Formato tipo PMA con contenido propio: clave por pregunta, ejemplos, resta por
// error y lista de palabras con letra dictada y conteo asistido.
test("sección con clave y ejemplos, lista de palabras y puntaje con resta por error", async ({
  page,
}) => {
  const nombre = `PMA e2e ${Date.now()}`;
  await page.goto("/pruebas/nueva");
  await page.getByLabel("Nombre", { exact: true }).fill(nombre);

  await page.getByRole("tab", { name: /Escalas/ }).click();
  for (const [codigo, nombreEscala] of [
    ["N", "Numérico"],
    ["F", "Fluidez"],
  ]) {
    await page.getByRole("button", { name: "Agregar escala" }).click();
    await page.getByLabel("Código de la escala").last().fill(codigo);
    await page.getByLabel("Nombre de la escala").last().fill(nombreEscala);
  }
  await page.getByLabel("Resta por error de la escala N").fill("1");

  // Sección Bien/Mal con la respuesta correcta en cada línea y un ejemplo.
  await page.getByRole("button", { name: "Agregar sección" }).click();
  await page
    .getByLabel("Usar una plantilla de opciones")
    .selectOption({ label: "Bien / Mal" });
  await page.getByRole("button", { name: /Carga rápida/ }).click();
  await page
    .getByLabel("Preguntas a agregar")
    .fill(
      "E.1 2 + 2 = 4 [N] *B\n> Dos más dos son cuatro.\n1. 3 + 3 = 6 [N] *B\n2. 5 + 5 = 11 [N] *M",
    );
  await expect(visible(page, "2 preguntas detectadas y 1 ejemplo")).toBeVisible();
  await page.getByRole("button", { name: "Agregar 3 preguntas" }).click();

  // Lista de palabras: la letra la dicta el examinador al aplicar.
  await page.getByRole("button", { name: "Agregar sección" }).click();
  await page
    .getByLabel("Tipo de respuesta")
    .filter({ visible: true })
    .selectOption("lista_palabras");
  await page
    .getByRole("button", { name: /Carga rápida/ })
    .filter({ visible: true })
    .click();
  await page.getByLabel("Preguntas a agregar").fill("Palabras con la letra indicada [F]");
  await page.getByRole("button", { name: "Agregar 1 pregunta" }).click();

  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
  await expect(visible(page, "Letra al aplicar")).toBeVisible();
  await expect(visible(page, "Aciertos − errores")).toBeVisible();

  // Vista previa: práctica con retroalimentación, luego las preguntas.
  await page.getByRole("link", { name: "Vista previa" }).click();
  await page.getByRole("button", { name: "Comenzar" }).click();
  await expect(visible(page, "Práctica")).toBeVisible();
  await page
    .getByRole("group", { name: /2 \+ 2/ })
    .getByLabel("Bien")
    .check();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status")).toContainText("¡Correcto!");
  await expect(page.getByRole("status")).toContainText("Dos más dos son cuatro.");
  await page.getByRole("button", { name: "Comenzar la sección" }).click();

  await page
    .getByRole("group", { name: /3 \+ 3/ })
    .getByLabel("Bien")
    .check();
  await page
    .getByRole("group", { name: /5 \+ 5/ })
    .getByLabel("Bien")
    .check();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await page.getByRole("button", { name: "Siguiente sección" }).click();

  await page.getByLabel("Letra que dicta el examinador").fill("s");
  await page.getByRole("button", { name: "Comenzar la sección" }).click();
  const palabra = page.getByLabel("Nueva palabra");
  for (const p of ["sol", "sapo", "Sol", "mesa"]) {
    await palabra.fill(p);
    await palabra.press("Enter");
  }
  await expect(
    page.getByRole("list", { name: "Palabras escritas" }).getByRole("listitem"),
  ).toHaveCount(4);
  await page.getByRole("button", { name: "Terminar" }).click();

  // N: 1 acierto − 1 error = 0. F: «sol» y «sapo» (la repetida y la de otra letra no cuentan).
  const escala = (n: string) => page.getByRole("listitem").filter({ hasText: n });
  await expect(escala("Numérico")).toContainText("1 acierto · 1 error");
  await expect(escala("Numérico")).toContainText("0 / 2");
  await expect(escala("Fluidez")).toContainText("2 aciertos");
  await page.getByRole("button", { name: "sapo: Cuenta" }).click();
  await expect(escala("Fluidez")).toContainText("1 acierto");

  // Limpieza: es un borrador, se elimina.
  await page.getByRole("link", { name: "Salir" }).click();
  await page.getByRole("button", { name: "Más acciones" }).click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page).toHaveURL(/\/pruebas$/);
});

// PNG de 1×1 válido.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==",
  "base64",
);

test("API de imágenes: solo mismo origen, valida el contenido y sirve con cabeceras seguras", async ({
  request,
  baseURL,
}) => {
  const sinOrigen = await request.post("/api/imagenes", { data: PNG });
  expect(sinOrigen.status()).toBe(403);

  const otroOrigen = await request.post("/api/imagenes", {
    data: PNG,
    headers: { Origin: "https://ejemplo.invalid" },
  });
  expect(otroOrigen.status()).toBe(403);

  const svg = await request.post("/api/imagenes", {
    data: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
    headers: { Origin: baseURL! },
  });
  expect(svg.status()).toBe(400);

  const ok = await request.post("/api/imagenes", {
    data: PNG,
    headers: { Origin: baseURL!, "Content-Type": "image/png" },
  });
  expect(ok.status()).toBe(201);
  const { id } = (await ok.json()) as { id: string };
  expect(id).toMatch(/^[0-9a-f]{64}$/);

  const img = await request.get(`/api/imagenes/${id}`);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toBe("image/png");
  expect(img.headers()["x-content-type-options"]).toBe("nosniff");
  expect(img.headers()["cache-control"]).toContain("immutable");
  expect(Buffer.from(await img.body()).equals(PNG)).toBe(true);

  expect((await request.get("/api/imagenes/no-es-un-id")).status()).toBe(404);
});
