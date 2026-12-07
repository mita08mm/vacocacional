import { subirImagen } from "@/backend/modules/imagenes/imagenes.service";
import { MAX_BYTES_IMAGEN } from "@/shared/pruebas/esquema";

/**
 * Sube una imagen (cuerpo binario) y devuelve su id.
 * Sin login por ahora: se acepta solo desde la propia aplicación (mismo origen).
 * Cuando exista autenticación, verificar aquí al evaluador.
 */
export async function POST(request: Request) {
  const origen = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origen || !host || new URL(origen).host !== host) {
    return Response.json({ error: "Origen no permitido" }, { status: 403 });
  }

  const declarado = Number(request.headers.get("content-length") ?? 0);
  if (declarado > MAX_BYTES_IMAGEN) {
    return Response.json({ error: "La imagen pesa más de 1 MB" }, { status: 413 });
  }

  const datos = Buffer.from(await request.arrayBuffer());
  const r = await subirImagen(datos);
  if (!r.ok) return Response.json({ error: r.error }, { status: 400 });
  return Response.json({ id: r.id }, { status: 201 });
}
