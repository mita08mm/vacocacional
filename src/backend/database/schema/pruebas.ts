import { relations } from "drizzle-orm";
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import {
  ESTADOS_PRUEBA,
  TIPOS_PRUEBA,
  TIPOS_RESPUESTA,
  type OpcionComunInput,
} from "../../../shared/pruebas/esquema";

/** Columna binaria de PostgreSQL (Drizzle no la trae como tipo propio). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

export const tipoPruebaEnum = pgEnum("tipo_prueba", TIPOS_PRUEBA);
export const estadoPruebaEnum = pgEnum("estado_prueba", ESTADOS_PRUEBA);
export const tipoRespuestaEnum = pgEnum("tipo_respuesta", TIPOS_RESPUESTA);

export const pruebas = pgTable("pruebas", {
  id: uuid().primaryKey().defaultRandom(),
  nombre: text().notNull(),
  sigla: text().notNull().default(""),
  descripcion: text().notNull().default(""),
  tipo: tipoPruebaEnum().notNull(),
  instrucciones: text().notNull().default(""),
  edadMinima: integer("edad_minima"),
  estado: estadoPruebaEnum().notNull().default("borrador"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Dimensiones que mide la prueba (p. ej. R, I, A, S, E, C en Holland). */
export const escalas = pgTable(
  "escalas",
  {
    id: uuid().primaryKey(),
    pruebaId: uuid("prueba_id")
      .notNull()
      .references(() => pruebas.id, { onDelete: "cascade" }),
    orden: integer().notNull(),
    codigo: text().notNull(),
    nombre: text().notNull(),
    descripcion: text().notNull().default(""),
    /** P.B. = aciertos − penalización × errores (0 = solo aciertos). */
    penalizacionError: real("penalizacion_error").notNull().default(0),
  },
  (t) => [index("escalas_prueba_idx").on(t.pruebaId)],
);

export const secciones = pgTable(
  "secciones",
  {
    id: uuid().primaryKey(),
    pruebaId: uuid("prueba_id")
      .notNull()
      .references(() => pruebas.id, { onDelete: "cascade" }),
    orden: integer().notNull(),
    titulo: text().notNull(),
    instrucciones: text().notNull().default(""),
    tiempoLimiteSeg: integer("tiempo_limite_seg"),
    tipoRespuesta: tipoRespuestaEnum("tipo_respuesta").notNull(),
    /** Opciones compartidas por todas las preguntas (secciones Sí/No y Likert). */
    opcionesComunes: jsonb("opciones_comunes")
      .$type<OpcionComunInput[]>()
      .notNull()
      .default([]),
    /** Lista de palabras: letra inicial fija; null = la dicta el examinador. */
    letra: text(),
  },
  (t) => [index("secciones_prueba_idx").on(t.pruebaId)],
);

export const items = pgTable(
  "items",
  {
    id: uuid().primaryKey(),
    seccionId: uuid("seccion_id")
      .notNull()
      .references(() => secciones.id, { onDelete: "cascade" }),
    orden: integer().notNull(),
    enunciado: text().notNull(),
    imagenId: text("imagen_id").references(() => imagenes.id),
    escalaId: uuid("escala_id").references(() => escalas.id, { onDelete: "set null" }),
    inverso: boolean().notNull().default(false),
    /** Índice de la opción común correcta (secciones de opciones comunes con clave). */
    opcionCorrecta: integer("opcion_correcta"),
    /** Ejemplo de práctica: no puntúa. */
    ejemplo: boolean().notNull().default(false),
    explicacion: text().notNull().default(""),
  },
  (t) => [index("items_seccion_idx").on(t.seccionId)],
);

/** Opciones propias de una pregunta (secciones de opción única). */
export const opciones = pgTable(
  "opciones",
  {
    id: uuid().primaryKey(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    orden: integer().notNull(),
    texto: text().notNull().default(""),
    imagenId: text("imagen_id").references(() => imagenes.id),
    valor: integer().notNull().default(1),
    esCorrecta: boolean("es_correcta").notNull().default(false),
    escalaId: uuid("escala_id").references(() => escalas.id, { onDelete: "set null" }),
  },
  (t) => [index("opciones_item_idx").on(t.itemId)],
);

/**
 * Imágenes de enunciados y opciones. El id es el SHA-256 del contenido:
 * la misma imagen se guarda una sola vez aunque la usen varias pruebas.
 */
export const imagenes = pgTable("imagenes", {
  id: text().primaryKey(),
  tipo: text().notNull(),
  bytes: integer().notNull(),
  datos: bytea().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const pruebasRelations = relations(pruebas, ({ many }) => ({
  escalas: many(escalas),
  secciones: many(secciones),
}));

export const escalasRelations = relations(escalas, ({ one }) => ({
  prueba: one(pruebas, { fields: [escalas.pruebaId], references: [pruebas.id] }),
}));

export const seccionesRelations = relations(secciones, ({ one, many }) => ({
  prueba: one(pruebas, { fields: [secciones.pruebaId], references: [pruebas.id] }),
  items: many(items),
}));

export const itemsRelations = relations(items, ({ one, many }) => ({
  seccion: one(secciones, { fields: [items.seccionId], references: [secciones.id] }),
  opciones: many(opciones),
}));

export const opcionesRelations = relations(opciones, ({ one }) => ({
  item: one(items, { fields: [opciones.itemId], references: [items.id] }),
}));
