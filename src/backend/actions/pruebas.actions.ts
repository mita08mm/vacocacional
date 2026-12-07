"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Sin login por ahora: la app se usa solo en local. Cuando exista
// autenticación, cada acción debe verificar al usuario y su rol aquí.
import * as servicio from "@/backend/modules/pruebas/pruebas.service";
import type { EstadoPrueba } from "@/shared/pruebas/esquema";

export type ResultadoAccion =
  { ok: true; id?: string } | { ok: false; errores: string[] };

function invalidar() {
  // Las páginas de pruebas leen sin caché; esto limpia lo que el navegador ya precargó.
  revalidatePath("/pruebas", "layout");
}

export async function guardarPruebaAction(
  id: string | null,
  datos: unknown,
): Promise<ResultadoAccion> {
  const r = await servicio.guardarPrueba(id, datos);
  if (!r.ok) return r;
  invalidar();
  return { ok: true, id: r.valor.id };
}

export async function duplicarPruebaAction(id: string): Promise<ResultadoAccion> {
  const r = await servicio.duplicarPrueba(id);
  if (!r.ok) return r;
  invalidar();
  redirect(`/pruebas/${r.valor.id}`);
}

export async function importarPruebaAction(contenido: unknown): Promise<ResultadoAccion> {
  const r = await servicio.importarPrueba(contenido);
  if (!r.ok) return r;
  invalidar();
  redirect(`/pruebas/${r.valor.id}`);
}

export async function cambiarEstadoAction(
  id: string,
  estado: EstadoPrueba,
): Promise<ResultadoAccion> {
  const r = await servicio.cambiarEstadoPrueba(id, estado);
  if (!r.ok) return r;
  invalidar();
  return { ok: true };
}

export async function eliminarPruebaAction(id: string): Promise<ResultadoAccion> {
  const r = await servicio.eliminarPrueba(id);
  if (!r.ok) return r;
  invalidar();
  redirect("/pruebas");
}
