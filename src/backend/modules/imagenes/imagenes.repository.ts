import "server-only";

import { and, inArray, lt, notExists, sql } from "drizzle-orm";

import { getDb } from "@/backend/database/client";
import { imagenes, items, opciones } from "@/backend/database/schema";

export type ImagenGuardada = { id: string; tipo: string; datos: Buffer };

/** Guarda la imagen si no existe (el id es el hash del contenido). */
export async function guardarImagen(imagen: ImagenGuardada): Promise<void> {
  await getDb()
    .insert(imagenes)
    .values({ ...imagen, bytes: imagen.datos.length })
    .onConflictDoNothing({ target: imagenes.id });
}

export async function obtenerImagen(id: string): Promise<ImagenGuardada | null> {
  const [fila] = await getDb()
    .select({ id: imagenes.id, tipo: imagenes.tipo, datos: imagenes.datos })
    .from(imagenes)
    .where(inArray(imagenes.id, [id]));
  return fila ?? null;
}

export async function obtenerImagenes(ids: string[]): Promise<ImagenGuardada[]> {
  if (ids.length === 0) return [];
  return getDb()
    .select({ id: imagenes.id, tipo: imagenes.tipo, datos: imagenes.datos })
    .from(imagenes)
    .where(inArray(imagenes.id, ids));
}

export async function idsExistentes(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const filas = await getDb()
    .select({ id: imagenes.id })
    .from(imagenes)
    .where(inArray(imagenes.id, ids));
  return new Set(filas.map((f) => f.id));
}

/**
 * Borra las imágenes que ninguna pregunta ni opción usa.
 * Se respeta un margen para no borrar las recién subidas de un editor sin guardar.
 */
export async function borrarHuerfanas(margenHoras = 24): Promise<number> {
  const db = getDb();
  const borradas = await db
    .delete(imagenes)
    .where(
      and(
        lt(imagenes.createdAt, sql`now() - make_interval(hours => ${margenHoras})`),
        notExists(
          db
            .select({ x: sql`1` })
            .from(items)
            .where(sql`${items.imagenId} = ${imagenes.id}`),
        ),
        notExists(
          db
            .select({ x: sql`1` })
            .from(opciones)
            .where(sql`${opciones.imagenId} = ${imagenes.id}`),
        ),
      ),
    )
    .returning({ id: imagenes.id });
  return borradas.length;
}
