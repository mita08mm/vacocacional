import "server-only";

import * as imagenes from "@/backend/modules/imagenes/imagenes.service";
import {
  archivoPruebaSchema,
  erroresParaPublicar,
  imagenesDePrueba,
  mensajesDeError,
  normalizarPrueba,
  pruebaSchema,
  type EstadoPrueba,
  type PruebaInput,
} from "@/shared/pruebas/esquema";

import * as repo from "./pruebas.repository";

export type Resultado<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { valor: T }))
  | { ok: false; errores: string[] };

const NO_ENCONTRADA = {
  ok: false as const,
  errores: ["La prueba no existe o fue eliminada"],
};

/** Valida lo que llega del cliente: nunca confiar en que el editor ya lo validó. */
async function validar(datos: unknown) {
  const parsed = pruebaSchema.safeParse(datos);
  if (!parsed.success)
    return { ok: false as const, errores: mensajesDeError(parsed.error) };
  const prueba = normalizarPrueba(parsed.data);
  const faltan = await imagenesFaltantes(prueba);
  if (faltan > 0) {
    return {
      ok: false as const,
      errores: [
        `${faltan === 1 ? "Una imagen" : `${faltan} imágenes`} ya no existe; vuelve a subirla`,
      ],
    };
  }
  return { ok: true as const, datos: prueba };
}

async function imagenesFaltantes(prueba: PruebaInput) {
  const ids = imagenesDePrueba(prueba);
  const existentes = await imagenes.idsExistentes(ids);
  return ids.filter((id) => !existentes.has(id)).length;
}

export async function guardarPrueba(
  id: string | null,
  datos: unknown,
): Promise<Resultado<{ id: string }>> {
  const v = await validar(datos);
  if (!v.ok) return v;

  if (id) {
    const actual = await repo.obtenerPrueba(id);
    if (!actual) return NO_ENCONTRADA;
    if (actual.estado === "publicada") {
      const errores = erroresParaPublicar(v.datos);
      if (errores.length) {
        return {
          ok: false,
          errores: ["Una prueba publicada debe poder aplicarse:", ...errores],
        };
      }
    }
    await repo.actualizarPrueba(id, v.datos);
    await imagenes.borrarHuerfanas();
    return { ok: true, valor: { id } };
  }
  return { ok: true, valor: { id: await repo.crearPrueba(v.datos) } };
}

export async function duplicarPrueba(id: string): Promise<Resultado<{ id: string }>> {
  const original = await repo.obtenerPrueba(id);
  if (!original) return NO_ENCONTRADA;
  const nuevoId = await repo.crearPrueba({
    ...original.datos,
    nombre: `${original.datos.nombre} (copia)`,
  });
  return { ok: true, valor: { id: nuevoId } };
}

export async function importarPrueba(
  contenido: unknown,
): Promise<Resultado<{ id: string }>> {
  const parsed = archivoPruebaSchema.safeParse(contenido);
  if (!parsed.success) {
    const esArchivoAjeno =
      typeof contenido !== "object" ||
      contenido === null ||
      (contenido as { formato?: unknown }).formato !== "vocacional/prueba";
    return {
      ok: false,
      errores: esArchivoAjeno
        ? ["El archivo no es una prueba exportada desde esta plataforma"]
        : mensajesDeError(parsed.error),
    };
  }
  const guardadas = await imagenes.importarImagenes(parsed.data.imagenes);
  if (!guardadas.ok) return { ok: false, errores: [guardadas.error] };
  const prueba = normalizarPrueba(
    reemplazarImagenes(parsed.data.prueba, (id) => guardadas.equivalencias.get(id) ?? id),
  );
  if ((await imagenesFaltantes(prueba)) > 0) {
    return { ok: false, errores: ["El archivo usa imágenes que no incluye"] };
  }
  const id = await repo.crearPrueba(prueba);
  return { ok: true, valor: { id } };
}

export async function cambiarEstadoPrueba(
  id: string,
  estado: EstadoPrueba,
): Promise<Resultado> {
  const actual = await repo.obtenerPrueba(id);
  if (!actual) return NO_ENCONTRADA;
  if (estado === "publicada") {
    const errores = erroresParaPublicar(actual.datos);
    if (errores.length) return { ok: false, errores };
  }
  await repo.cambiarEstado(id, estado);
  return { ok: true };
}

export async function eliminarPrueba(id: string): Promise<Resultado> {
  const actual = await repo.obtenerPrueba(id);
  if (!actual) return NO_ENCONTRADA;
  if (actual.estado !== "borrador") {
    return {
      ok: false,
      errores: [
        "Solo se pueden eliminar borradores. Las pruebas publicadas se archivan.",
      ],
    };
  }
  await repo.eliminarBorrador(id);
  await imagenes.borrarHuerfanas();
  return { ok: true };
}

/** Prueba lista para exportar, con sus imágenes en base64. */
export async function exportarPrueba(id: string) {
  const prueba = await repo.obtenerPrueba(id);
  if (!prueba) return null;
  return {
    prueba,
    imagenes: await imagenes.exportarImagenes(imagenesDePrueba(prueba.datos)),
  };
}

function reemplazarImagenes(
  prueba: PruebaInput,
  nuevoId: (id: string) => string,
): PruebaInput {
  const cambiar = (id: string | null) => (id ? nuevoId(id) : null);
  return {
    ...prueba,
    secciones: prueba.secciones.map((s) => ({
      ...s,
      items: s.items.map((i) => ({
        ...i,
        imagen: cambiar(i.imagen),
        opciones: i.opciones.map((o) => ({ ...o, imagen: cambiar(o.imagen) })),
      })),
    })),
  };
}

export const { listarPruebas, obtenerPrueba } = repo;
