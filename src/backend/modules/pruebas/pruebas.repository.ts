import "server-only";

import {
  and,
  asc,
  countDistinct,
  desc,
  eq,
  ilike,
  inArray,
  ne,
  or,
  sql,
} from "drizzle-orm";

import { getDb } from "@/backend/database/client";
import { escalas, items, opciones, pruebas, secciones } from "@/backend/database/schema";
import type { EstadoPrueba, PruebaInput, TipoPrueba } from "@/shared/pruebas/esquema";

export type PruebaResumen = {
  id: string;
  nombre: string;
  sigla: string;
  tipo: TipoPrueba;
  estado: EstadoPrueba;
  secciones: number;
  preguntas: number;
  updatedAt: Date;
};

export type PruebaGuardada = {
  id: string;
  estado: EstadoPrueba;
  createdAt: Date;
  updatedAt: Date;
  datos: PruebaInput;
};

type Db = ReturnType<typeof getDb>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export async function listarPruebas(filtro: {
  archivadas: boolean;
  busqueda?: string;
}): Promise<PruebaResumen[]> {
  const condiciones = [
    filtro.archivadas ? eq(pruebas.estado, "archivada") : ne(pruebas.estado, "archivada"),
  ];
  const q = filtro.busqueda?.trim();
  if (q) {
    const patron = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    condiciones.push(or(ilike(pruebas.nombre, patron), ilike(pruebas.sigla, patron))!);
  }

  return getDb()
    .select({
      id: pruebas.id,
      nombre: pruebas.nombre,
      sigla: pruebas.sigla,
      tipo: pruebas.tipo,
      estado: pruebas.estado,
      updatedAt: pruebas.updatedAt,
      secciones: countDistinct(secciones.id),
      // Los ejemplos de práctica no cuentan como preguntas.
      preguntas:
        sql<number>`count(${items.id}) filter (where ${items.ejemplo} = false)`.mapWith(
          Number,
        ),
    })
    .from(pruebas)
    .leftJoin(secciones, eq(secciones.pruebaId, pruebas.id))
    .leftJoin(items, eq(items.seccionId, secciones.id))
    .where(and(...condiciones))
    .groupBy(pruebas.id)
    .orderBy(desc(pruebas.updatedAt));
}

export async function obtenerPrueba(id: string): Promise<PruebaGuardada | null> {
  if (!esUuid(id)) return null;
  const fila = await getDb().query.pruebas.findFirst({
    where: eq(pruebas.id, id),
    with: {
      escalas: { orderBy: asc(escalas.orden) },
      secciones: {
        orderBy: asc(secciones.orden),
        with: {
          items: {
            orderBy: asc(items.orden),
            with: { opciones: { orderBy: asc(opciones.orden) } },
          },
        },
      },
    },
  });
  if (!fila) return null;

  return {
    id: fila.id,
    estado: fila.estado,
    createdAt: fila.createdAt,
    updatedAt: fila.updatedAt,
    // Al leer, la clave de cada elemento es su id en la base de datos.
    datos: {
      nombre: fila.nombre,
      sigla: fila.sigla,
      descripcion: fila.descripcion,
      tipo: fila.tipo,
      instrucciones: fila.instrucciones,
      edadMinima: fila.edadMinima,
      escalas: fila.escalas.map((e) => ({
        clave: e.id,
        codigo: e.codigo,
        nombre: e.nombre,
        descripcion: e.descripcion,
        penalizacionError: e.penalizacionError,
      })),
      secciones: fila.secciones.map((s) => ({
        clave: s.id,
        titulo: s.titulo,
        instrucciones: s.instrucciones,
        tiempoLimiteSeg: s.tiempoLimiteSeg,
        tipoRespuesta: s.tipoRespuesta,
        opcionesComunes: s.opcionesComunes,
        letra: s.letra,
        items: s.items.map((i) => ({
          clave: i.id,
          enunciado: i.enunciado,
          imagen: i.imagenId,
          escalaClave: i.escalaId,
          inverso: i.inverso,
          opcionCorrecta: i.opcionCorrecta,
          ejemplo: i.ejemplo,
          explicacion: i.explicacion,
          opciones: i.opciones.map((o) => ({
            texto: o.texto,
            imagen: o.imagenId,
            valor: o.valor,
            esCorrecta: o.esCorrecta,
            escalaClave: o.escalaId,
          })),
        })),
      })),
    },
  };
}

/** Crea una prueba nueva (en borrador) y devuelve su id. */
export async function crearPrueba(datos: PruebaInput): Promise<string> {
  return getDb().transaction(async (tx) => {
    const [fila] = await tx
      .insert(pruebas)
      .values({ ...camposPrueba(datos), estado: "borrador" })
      .returning({ id: pruebas.id });
    await escribirContenido(tx, fila.id, datos);
    return fila.id;
  });
}

/**
 * Reemplaza todo el contenido de la prueba.
 * Mientras no existan aplicaciones que referencien preguntas, reemplazar es
 * más simple y seguro que calcular diferencias. Cuando existan, editar una
 * prueba ya aplicada deberá crear una versión nueva.
 */
export async function actualizarPrueba(id: string, datos: PruebaInput): Promise<boolean> {
  if (!esUuid(id)) return false;
  return getDb().transaction(async (tx) => {
    const actualizadas = await tx
      .update(pruebas)
      .set({ ...camposPrueba(datos), updatedAt: new Date() })
      .where(eq(pruebas.id, id))
      .returning({ id: pruebas.id });
    if (actualizadas.length === 0) return false;
    await tx.delete(secciones).where(eq(secciones.pruebaId, id));
    await tx.delete(escalas).where(eq(escalas.pruebaId, id));
    await escribirContenido(tx, id, datos);
    return true;
  });
}

export async function cambiarEstado(id: string, estado: EstadoPrueba): Promise<boolean> {
  if (!esUuid(id)) return false;
  const filas = await getDb()
    .update(pruebas)
    .set({ estado, updatedAt: new Date() })
    .where(eq(pruebas.id, id))
    .returning({ id: pruebas.id });
  return filas.length > 0;
}

/** Borra definitivamente; solo se permite en borradores. */
export async function eliminarBorrador(id: string): Promise<boolean> {
  if (!esUuid(id)) return false;
  const filas = await getDb()
    .delete(pruebas)
    .where(and(eq(pruebas.id, id), inArray(pruebas.estado, ["borrador"])))
    .returning({ id: pruebas.id });
  return filas.length > 0;
}

function camposPrueba(datos: PruebaInput) {
  return {
    nombre: datos.nombre,
    sigla: datos.sigla,
    descripcion: datos.descripcion,
    tipo: datos.tipo,
    instrucciones: datos.instrucciones,
    edadMinima: datos.edadMinima,
  };
}

/** Inserta escalas, secciones, preguntas y opciones con ids nuevos. */
async function escribirContenido(tx: Tx, pruebaId: string, datos: PruebaInput) {
  const idEscala = new Map(datos.escalas.map((e) => [e.clave, crypto.randomUUID()]));
  const escala = (clave: string | null) => (clave ? (idEscala.get(clave) ?? null) : null);

  const filasEscalas = datos.escalas.map((e, orden) => ({
    id: idEscala.get(e.clave)!,
    pruebaId,
    orden,
    codigo: e.codigo,
    nombre: e.nombre,
    descripcion: e.descripcion,
    penalizacionError: e.penalizacionError,
  }));

  const filasSecciones: (typeof secciones.$inferInsert)[] = [];
  const filasItems: (typeof items.$inferInsert)[] = [];
  const filasOpciones: (typeof opciones.$inferInsert)[] = [];

  datos.secciones.forEach((s, ordenSeccion) => {
    const seccionId = crypto.randomUUID();
    filasSecciones.push({
      id: seccionId,
      pruebaId,
      orden: ordenSeccion,
      titulo: s.titulo,
      instrucciones: s.instrucciones,
      tiempoLimiteSeg: s.tiempoLimiteSeg,
      tipoRespuesta: s.tipoRespuesta,
      opcionesComunes: s.opcionesComunes,
      letra: s.letra,
    });
    s.items.forEach((item, ordenItem) => {
      const itemId = crypto.randomUUID();
      filasItems.push({
        id: itemId,
        seccionId,
        orden: ordenItem,
        enunciado: item.enunciado,
        imagenId: item.imagen,
        escalaId: escala(item.escalaClave),
        inverso: item.inverso,
        opcionCorrecta: item.opcionCorrecta,
        ejemplo: item.ejemplo,
        explicacion: item.explicacion,
      });
      item.opciones.forEach((o, ordenOpcion) => {
        filasOpciones.push({
          id: crypto.randomUUID(),
          itemId,
          orden: ordenOpcion,
          texto: o.texto,
          imagenId: o.imagen,
          valor: o.valor,
          esCorrecta: o.esCorrecta,
          escalaId: escala(o.escalaClave),
        });
      });
    });
  });

  // Por lotes, para no superar el límite de parámetros de PostgreSQL en pruebas largas.
  for (const lote of lotes(filasEscalas)) await tx.insert(escalas).values(lote);
  for (const lote of lotes(filasSecciones)) await tx.insert(secciones).values(lote);
  for (const lote of lotes(filasItems)) await tx.insert(items).values(lote);
  for (const lote of lotes(filasOpciones)) await tx.insert(opciones).values(lote);
}

function lotes<T>(filas: T[], tamano = 1000): T[][] {
  const resultado: T[][] = [];
  for (let i = 0; i < filas.length; i += tamano)
    resultado.push(filas.slice(i, i + tamano));
  return resultado;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function esUuid(id: string) {
  return UUID.test(id);
}
