import { connection } from "next/server";

import { obtenerImagen } from "@/backend/modules/imagenes/imagenes.service";
import { imagenIdSchema } from "@/shared/pruebas/esquema";

/** Sirve una imagen. Su id es el hash del contenido: nunca cambia, se cachea para siempre. */
export async function GET(_request: Request, ctx: RouteContext<"/api/imagenes/[id]">) {
  await connection();
  const { id } = await ctx.params;
  if (!imagenIdSchema.safeParse(id).success) {
    return new Response(null, { status: 404 });
  }
  const imagen = await obtenerImagen(id);
  if (!imagen) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(imagen.datos), {
    headers: {
      "Content-Type": imagen.tipo,
      "Content-Length": String(imagen.datos.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
