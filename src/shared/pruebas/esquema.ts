import { z } from "zod";

/**
 * Formato de una prueba tal como la edita el evaluador, se guarda y se exporta.
 * Las referencias internas (pregunta → escala) usan `clave`, un identificador
 * propio del documento, para que la prueba pueda moverse entre bases de datos.
 */

export const TIPOS_PRUEBA = [
  "intereses",
  "aptitudes",
  "personalidad",
  "complementario",
  "otro",
] as const;

export const ESTADOS_PRUEBA = ["borrador", "publicada", "archivada"] as const;

export const TIPOS_RESPUESTA = [
  "opcion_unica",
  "seleccion_multiple",
  "si_no",
  "likert",
  "texto_abierto",
  "lista_palabras",
] as const;

export type TipoPrueba = (typeof TIPOS_PRUEBA)[number];
export type EstadoPrueba = (typeof ESTADOS_PRUEBA)[number];
export type TipoRespuesta = (typeof TIPOS_RESPUESTA)[number];

export const ETIQUETA_TIPO_PRUEBA: Record<TipoPrueba, string> = {
  intereses: "Intereses",
  aptitudes: "Aptitudes",
  personalidad: "Personalidad / carácter",
  complementario: "Complementario",
  otro: "Otro",
};

export const ETIQUETA_ESTADO: Record<EstadoPrueba, string> = {
  borrador: "Borrador",
  publicada: "Publicada",
  archivada: "Archivada",
};

export const ETIQUETA_TIPO_RESPUESTA: Record<TipoRespuesta, string> = {
  opcion_unica: "Opción única (cada pregunta con sus opciones)",
  seleccion_multiple: "Selección múltiple (marcar todas las correctas)",
  si_no: "Sí / No (o dos opciones comunes)",
  likert: "Escala (Likert)",
  texto_abierto: "Respuesta abierta",
  lista_palabras: "Lista de palabras (fluidez)",
};

/** Tipos cuyas opciones se definen una sola vez para toda la sección. */
export function usaOpcionesComunes(tipo: TipoRespuesta) {
  return tipo === "si_no" || tipo === "likert";
}

/** Tipos en que cada pregunta tiene sus propias opciones. */
export function usaOpcionesPropias(tipo: TipoRespuesta) {
  return tipo === "opcion_unica" || tipo === "seleccion_multiple";
}

/** Tipos que el evaluador revisa a mano (no se califican solos por completo). */
export function requiereRevision(tipo: TipoRespuesta) {
  return tipo === "texto_abierto" || tipo === "lista_palabras";
}

/** Identificador de una imagen guardada: el SHA-256 de su contenido (hex). */
export const imagenIdSchema = z.string().regex(/^[0-9a-f]{64}$/, "Imagen inválida");

const clave = z.string().trim().min(1);
const texto = z.string().trim();

export const escalaSchema = z.object({
  clave,
  codigo: texto
    .min(1, "El código de la escala es obligatorio")
    .max(12, "Código de escala demasiado largo"),
  nombre: texto.min(1, "El nombre de la escala es obligatorio"),
  descripcion: texto.default(""),
  /**
   * Fórmula del puntaje bruto: P.B. = aciertos − penalización × errores.
   * 0 = solo aciertos; 1 = aciertos − errores; la que indique el manual.
   */
  penalizacionError: z
    .number()
    .min(0, "La penalización no puede ser negativa")
    .max(10, "Penalización demasiado alta")
    .default(0),
});

export const opcionComunSchema = z.object({
  texto: texto.min(1, "Cada opción necesita un texto"),
  valor: z.number().int(),
});

export const opcionSchema = z
  .object({
    texto: texto.default(""),
    imagen: imagenIdSchema.nullable().default(null),
    valor: z.number().int().default(1),
    esCorrecta: z.boolean().default(false),
    escalaClave: clave.nullable().default(null),
  })
  .refine((o) => o.texto !== "" || o.imagen !== null, {
    message: "Cada opción necesita un texto o una imagen",
  });

export const itemSchema = z
  .object({
    clave,
    enunciado: texto.default(""),
    imagen: imagenIdSchema.nullable().default(null),
    escalaClave: clave.nullable().default(null),
    inverso: z.boolean().default(false),
    /** Índice de la opción común correcta (secciones Sí/No o Likert con clave). */
    opcionCorrecta: z.number().int().min(0).nullable().default(null),
    /** Ejemplo de práctica: se muestra antes de la prueba y no puntúa. */
    ejemplo: z.boolean().default(false),
    /** Explicación que ve el evaluado después de responder un ejemplo. */
    explicacion: texto.default(""),
    opciones: z.array(opcionSchema).default([]),
  })
  .refine((i) => i.enunciado !== "" || i.imagen !== null, {
    message: "Hay una pregunta sin enunciado ni imagen",
  });

export const LETRA = /^[a-zñ]$/;

export const seccionSchema = z.object({
  clave,
  titulo: texto.min(1, "Cada sección necesita un título"),
  instrucciones: texto.default(""),
  tiempoLimiteSeg: z.number().int().positive().nullable().default(null),
  tipoRespuesta: z.enum(TIPOS_RESPUESTA),
  opcionesComunes: z.array(opcionComunSchema).default([]),
  /**
   * Lista de palabras: letra inicial fija. Null = la dicta el examinador al aplicar.
   */
  letra: z
    .string()
    .trim()
    .toLowerCase()
    .regex(LETRA, "La letra debe ser una sola letra (a–z o ñ)")
    .nullable()
    .default(null),
  items: z.array(itemSchema).default([]),
});

export const pruebaSchema = z
  .object({
    nombre: texto.min(1, "El nombre de la prueba es obligatorio").max(200),
    sigla: texto.max(20, "La sigla es demasiado larga").default(""),
    descripcion: texto.default(""),
    tipo: z.enum(TIPOS_PRUEBA),
    instrucciones: texto.default(""),
    edadMinima: z.number().int().min(0).max(120).nullable().default(null),
    escalas: z.array(escalaSchema).default([]),
    secciones: z.array(seccionSchema).default([]),
  })
  .superRefine((prueba, ctx) => {
    for (const mensaje of erroresDeConsistencia(prueba)) {
      ctx.addIssue({ code: "custom", message: mensaje });
    }
  });

export type EscalaInput = z.infer<typeof escalaSchema>;
export type OpcionComunInput = z.infer<typeof opcionComunSchema>;
export type OpcionInput = z.infer<typeof opcionSchema>;
export type ItemInput = z.infer<typeof itemSchema>;
export type SeccionInput = z.infer<typeof seccionSchema>;
export type PruebaInput = z.infer<typeof pruebaSchema>;

/** Archivo que se descarga al exportar y que se acepta al importar. */
export const FORMATO_EXPORTACION = "vocacional/prueba";

/** Tipos de imagen aceptados (sin SVG: puede contener código). */
export const TIPOS_IMAGEN = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;
export type TipoImagen = (typeof TIPOS_IMAGEN)[number];
export const MAX_BYTES_IMAGEN = 1024 * 1024;

export const archivoPruebaSchema = z.object({
  formato: z.literal(FORMATO_EXPORTACION),
  /** 1: sin imágenes. 2: incluye las imágenes en base64. */
  version: z.union([z.literal(1), z.literal(2)]),
  prueba: pruebaSchema,
  imagenes: z
    .record(
      imagenIdSchema,
      z.object({ tipo: z.enum(TIPOS_IMAGEN), datos: z.string().min(1) }),
    )
    .default({}),
});

export type ArchivoPrueba = z.infer<typeof archivoPruebaSchema>;

function nombreSeccion(i: number, s: { titulo: string }) {
  return `Sección ${i + 1}${s.titulo ? ` («${s.titulo}»)` : ""}`;
}

/** Reglas que cruzan partes de la prueba y que zod no expresa por campo. */
function erroresDeConsistencia(prueba: {
  escalas: EscalaInput[];
  secciones: SeccionInput[];
}): string[] {
  const errores: string[] = [];
  const claves = new Set(prueba.escalas.map((e) => e.clave));

  const codigos = new Map<string, number>();
  for (const e of prueba.escalas) {
    const c = e.codigo.toUpperCase();
    codigos.set(c, (codigos.get(c) ?? 0) + 1);
  }
  for (const [codigo, n] of codigos) {
    if (n > 1) errores.push(`El código de escala «${codigo}» está repetido`);
  }

  prueba.secciones.forEach((s, i) => {
    const donde = nombreSeccion(i, s);
    if (usaOpcionesComunes(s.tipoRespuesta) && s.opcionesComunes.length < 2) {
      errores.push(`${donde}: necesita al menos dos opciones de respuesta`);
    }
    let nEjemplo = 0;
    let nPregunta = 0;
    s.items.forEach((item) => {
      const pregunta = item.ejemplo
        ? `${donde}, ejemplo ${++nEjemplo}`
        : `${donde}, pregunta ${++nPregunta}`;
      if (item.escalaClave && !claves.has(item.escalaClave)) {
        errores.push(`${pregunta}: la escala asignada no existe`);
      }
      if (
        usaOpcionesComunes(s.tipoRespuesta) &&
        item.opcionCorrecta !== null &&
        item.opcionCorrecta >= s.opcionesComunes.length
      ) {
        errores.push(`${pregunta}: la respuesta correcta no es una de las opciones`);
      }
      if (usaOpcionesPropias(s.tipoRespuesta)) {
        if (item.opciones.length < 2) {
          errores.push(`${pregunta}: necesita al menos dos opciones`);
        }
        const correctas = item.opciones.filter((o) => o.esCorrecta).length;
        if (s.tipoRespuesta === "opcion_unica" && correctas > 1) {
          errores.push(`${pregunta}: solo puede haber una respuesta correcta`);
        }
        if (s.tipoRespuesta === "seleccion_multiple" && correctas === 0) {
          errores.push(`${pregunta}: marca al menos una opción correcta`);
        }
        for (const o of item.opciones) {
          if (o.escalaClave && !claves.has(o.escalaClave)) {
            errores.push(`${pregunta}: una opción apunta a una escala que no existe`);
          }
        }
      }
    });
  });
  return errores;
}

/** Requisitos extra para publicar: la prueba tiene que poder aplicarse. */
export function erroresParaPublicar(prueba: PruebaInput): string[] {
  const errores: string[] = [];
  if (prueba.secciones.length === 0) errores.push("La prueba no tiene secciones");
  prueba.secciones.forEach((s, i) => {
    if (!s.items.some((item) => !item.ejemplo)) {
      errores.push(`${nombreSeccion(i, s)}: no tiene preguntas`);
    }
  });
  return errores;
}

/**
 * Quita los datos que no aplican al tipo de respuesta de cada sección
 * (p. ej. opciones propias en una sección Sí/No), para guardar solo lo que se usa.
 */
export function normalizarPrueba(prueba: PruebaInput): PruebaInput {
  return {
    ...prueba,
    secciones: prueba.secciones.map((s) => {
      const comunes = usaOpcionesComunes(s.tipoRespuesta);
      const propias = usaOpcionesPropias(s.tipoRespuesta);
      const sinEscala = s.tipoRespuesta === "texto_abierto";
      // Los ejemplos van primero: se practican antes de las preguntas.
      const items = [
        ...s.items.filter((i) => i.ejemplo),
        ...s.items.filter((i) => !i.ejemplo),
      ];
      return {
        ...s,
        opcionesComunes: comunes ? s.opcionesComunes : [],
        letra: s.tipoRespuesta === "lista_palabras" ? s.letra : null,
        items: items.map((item) => {
          const opcionCorrecta = comunes ? item.opcionCorrecta : null;
          return {
            ...item,
            // Con respuesta correcta, la pregunta puntúa por acierto: no se invierte.
            inverso: comunes && opcionCorrecta === null ? item.inverso : false,
            opcionCorrecta,
            escalaClave: sinEscala ? null : item.escalaClave,
            explicacion: item.ejemplo ? item.explicacion : "",
            opciones: propias
              ? item.opciones.map((o) => ({
                  ...o,
                  // En selección múltiple las opciones no suman a escalas propias.
                  escalaClave: s.tipoRespuesta === "opcion_unica" ? o.escalaClave : null,
                }))
              : [],
          };
        }),
      };
    }),
  };
}

/** Ids de todas las imágenes que usa la prueba. */
export function imagenesDePrueba(prueba: PruebaInput): string[] {
  const ids = new Set<string>();
  for (const s of prueba.secciones) {
    for (const i of s.items) {
      if (i.imagen) ids.add(i.imagen);
      for (const o of i.opciones) if (o.imagen) ids.add(o.imagen);
    }
  }
  return [...ids];
}

/** Lista legible de errores de validación, para mostrar al evaluador. */
export function mensajesDeError(error: z.ZodError): string[] {
  const mensajes = error.issues.map((issue) => issue.message);
  return [...new Set(mensajes)];
}
