import { connection } from "next/server";

import { exportarPrueba } from "@/backend/modules/pruebas/pruebas.service";
import { FORMATO_EXPORTACION, type ArchivoPrueba } from "@/shared/pruebas/esquema";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/pruebas/[id]/exportar">,
) {
  await connection();
  const { id } = await ctx.params;
  const exportada = await exportarPrueba(id);
  if (!exportada) {
    return Response.json({ error: "La prueba no existe" }, { status: 404 });
  }
  const { prueba, imagenes } = exportada;

  const archivo: ArchivoPrueba = {
    formato: FORMATO_EXPORTACION,
    version: 2,
    prueba: prueba.datos,
    imagenes,
  };
  const nombre = (prueba.datos.sigla || prueba.datos.nombre)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

  return new Response(JSON.stringify(archivo, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="prueba-${nombre || "sin-nombre"}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
