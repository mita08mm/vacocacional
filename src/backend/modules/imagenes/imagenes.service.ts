import "server-only";

import { createHash } from "node:crypto";

import { MAX_BYTES_IMAGEN, type TipoImagen } from "@/shared/pruebas/esquema";

import * as repo from "./imagenes.repository";

export type ResultadoImagen = { ok: true; id: string } | { ok: false; error: string };

/** Detecta el tipo por los primeros bytes; no se confía en lo que declara el navegador. */
export function detectarTipo(datos: Buffer): TipoImagen | null {
  const inicia = (...bytes: number[]) => bytes.every((b, i) => datos[i] === b);
  if (inicia(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (inicia(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (
    datos
      .subarray(0, 6)
      .toString("ascii")
      .match(/^GIF8[79]a$/)
  )
    return "image/gif";
  if (
    datos.subarray(0, 4).toString("ascii") === "RIFF" &&
    datos.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function subirImagen(datos: Buffer): Promise<ResultadoImagen> {
  if (datos.length === 0) return { ok: false, error: "El archivo está vacío" };
  if (datos.length > MAX_BYTES_IMAGEN) {
    return { ok: false, error: "La imagen pesa más de 1 MB" };
  }
  const tipo = detectarTipo(datos);
  if (!tipo) return { ok: false, error: "Solo se aceptan imágenes PNG, JPG, WEBP o GIF" };
  const id = createHash("sha256").update(datos).digest("hex");
  await repo.guardarImagen({ id, tipo, datos });
  return { ok: true, id };
}

/** Imágenes en base64 para incluirlas en el archivo exportado. */
export async function exportarImagenes(
  ids: string[],
): Promise<Record<string, { tipo: TipoImagen; datos: string }>> {
  const filas = await repo.obtenerImagenes(ids);
  return Object.fromEntries(
    filas.map((f) => [
      f.id,
      { tipo: f.tipo as TipoImagen, datos: f.datos.toString("base64") },
    ]),
  );
}

/**
 * Guarda las imágenes de un archivo importado. Cada una se valida y se vuelve a
 * calcular su id; devuelve la equivalencia id del archivo → id guardado.
 */
export async function importarImagenes(
  imagenes: Record<string, { datos: string }>,
): Promise<
  { ok: true; equivalencias: Map<string, string> } | { ok: false; error: string }
> {
  const equivalencias = new Map<string, string>();
  for (const [idArchivo, { datos }] of Object.entries(imagenes)) {
    const r = await subirImagen(Buffer.from(datos, "base64"));
    if (!r.ok) return { ok: false, error: `Imagen del archivo inválida: ${r.error}` };
    equivalencias.set(idArchivo, r.id);
  }
  return { ok: true, equivalencias };
}

export const { obtenerImagen, idsExistentes, borrarHuerfanas } = repo;
