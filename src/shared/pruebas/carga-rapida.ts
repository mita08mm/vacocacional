import { nuevaClave as claveAleatoria } from "../utils/clave";

import {
  usaOpcionesComunes,
  usaOpcionesPropias,
  type EscalaInput,
  type ItemInput,
  type OpcionComunInput,
  type TipoRespuesta,
} from "./esquema";
import { nuevaOpcion, nuevoItem } from "./plantillas";

/**
 * Convierte texto pegado (por ejemplo, copiado de una prueba en Word) en preguntas.
 *
 * Sí/No, Likert, abiertas y lista de palabras: una pregunta por línea.
 *   1. Me gusta reparar aparatos eléctricos [R]
 *   2. Prefiero trabajar solo [-S]        ← "-" = puntúa al revés
 *   3. 12 + 7 + 30 = 49 *B                ← "*B" = la respuesta correcta es la opción «B…»
 *
 * Opción única y selección múltiple: la pregunta y debajo sus opciones con letra.
 *   ¿Qué palabra significa lo mismo que ALEGRE?
 *   a) triste
 *   *b) contento                          ← "*" marca la correcta (en selección múltiple, varias)
 *   c) cansado
 *
 * Ejemplos de práctica (no puntúan): la línea empieza con «E.1», «E1» o «Ejemplo 1».
 * Las líneas que empiezan con «>» son la explicación del ejemplo anterior.
 *
 * Los códigos entre corchetes son los de las escalas definidas en la prueba.
 */

export type ResultadoCargaRapida = { items: ItemInput[]; errores: string[] };

export type SeccionCarga = {
  tipoRespuesta: TipoRespuesta;
  opcionesComunes: OpcionComunInput[];
};

// «1.», «2)», «3 -»… pero no «3.5» ni «12 - 5» (sumas y restas de las secciones numéricas).
const NUMERACION = /^\s*\d{1,4}\s*(?:[.):–](?!\d)|-(?=\s+\D))\s*/;
const EJEMPLO = /^\s*(?:E\.?\s*\d{1,3}|Ejemplo\s*\d{1,3})\s*[.)\-–:]?\s+/i;
const EXPLICACION = /^\s*>\s?(.*)$/;
const ETIQUETA_ESCALA = /\s*\[\s*(-?)\s*([^\]]+?)\s*\]\s*$/;
const CLAVE_COMUN = /\s+\*\s*([^\s*[\]]+)\s*$/;
const OPCION = /^\s*(\*?)\s*[a-zA-Z]\s*[).]\s+(.*)$/;

type Linea = {
  texto: string;
  codigo: string | null;
  inverso: boolean;
  correcta: string | null;
};

/** Separa del final de la línea la etiqueta de escala y la clave `*X`, en cualquier orden. */
function separarSufijos(linea: string): Linea {
  let texto = linea.trim();
  let codigo: string | null = null;
  let inverso = false;
  let correcta: string | null = null;
  for (let cambio = true; cambio;) {
    cambio = false;
    const escala: RegExpMatchArray | null =
      codigo === null ? texto.match(ETIQUETA_ESCALA) : null;
    if (escala) {
      codigo = escala[2].toUpperCase();
      inverso = escala[1] === "-";
      texto = texto.slice(0, escala.index).trim();
      cambio = true;
    }
    const clave: RegExpMatchArray | null =
      correcta === null ? texto.match(CLAVE_COMUN) : null;
    if (clave) {
      correcta = clave[1];
      texto = texto.slice(0, clave.index).trim();
      cambio = true;
    }
  }
  return { texto, codigo, inverso, correcta };
}

function normalizar(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

/** Índice de la opción común que corresponde a «B», «Bien», «2»… o null si no hay una sola. */
function buscarOpcionComun(opciones: OpcionComunInput[], clave: string): number | null {
  const c = normalizar(clave);
  const exacta = opciones.findIndex((o) => normalizar(o.texto) === c);
  if (exacta >= 0) return exacta;
  if (/^\d+$/.test(c)) {
    const n = Number(c);
    if (n >= 1 && n <= opciones.length) return n - 1;
  }
  const porInicio = opciones.flatMap((o, i) =>
    normalizar(o.texto).startsWith(c) ? [i] : [],
  );
  return porInicio.length === 1 ? porInicio[0] : null;
}

export function parsearCargaRapida(
  texto: string,
  seccion: SeccionCarga,
  escalas: Pick<EscalaInput, "clave" | "codigo">[],
  nuevaClave: () => string = claveAleatoria,
): ResultadoCargaRapida {
  const tipo = seccion.tipoRespuesta;
  const porCodigo = new Map(escalas.map((e) => [e.codigo.trim().toUpperCase(), e.clave]));
  const errores: string[] = [];
  const items: ItemInput[] = [];
  const lineas = texto.split(/\r?\n/);

  function resolverEscala(codigo: string | null, nLinea: number): string | null {
    if (!codigo) return null;
    const clave = porCodigo.get(codigo);
    if (!clave)
      errores.push(`Línea ${nLinea}: la escala «${codigo}» no existe en la prueba`);
    return clave ?? null;
  }

  /** Quita la numeración o la marca de ejemplo del comienzo. */
  function encabezado(linea: string) {
    const ejemplo = EJEMPLO.test(linea);
    return {
      ejemplo,
      resto: ejemplo ? linea.replace(EJEMPLO, "") : linea.replace(NUMERACION, ""),
    };
  }

  // Pregunta en construcción (las opciones y la explicación se le agregan debajo).
  let actual: { item: ItemInput; linea: number } | null = null;

  const cerrar = () => {
    if (!actual) return;
    const { item, linea } = actual;
    actual = null;
    items.push(item);
    if (!usaOpcionesPropias(tipo)) return;
    const nombre = `Línea ${linea}: la pregunta «${recortar(item.enunciado)}»`;
    const correctas = item.opciones.filter((o) => o.esCorrecta).length;
    if (item.opciones.length < 2) errores.push(`${nombre} tiene menos de dos opciones`);
    if (tipo === "opcion_unica" && correctas > 1)
      errores.push(`${nombre} tiene más de una respuesta correcta`);
    if (tipo === "seleccion_multiple" && correctas === 0)
      errores.push(`${nombre} no tiene ninguna opción marcada con *`);
  };

  lineas.forEach((original, i) => {
    const n = i + 1;
    const linea = original.trim();
    if (!linea) return;

    const explicacion = linea.match(EXPLICACION);
    if (explicacion) {
      const ultimo: ItemInput | undefined = actual?.item ?? items.at(-1);
      if (!ultimo?.ejemplo) {
        errores.push(`Línea ${n}: la explicación «>» va debajo de un ejemplo`);
        return;
      }
      ultimo.explicacion = [ultimo.explicacion, explicacion[1].trim()]
        .filter(Boolean)
        .join(" ");
      return;
    }

    if (usaOpcionesPropias(tipo)) {
      const opcion = linea.match(OPCION);
      if (opcion) {
        if (!actual) {
          errores.push(`Línea ${n}: hay una opción antes de cualquier pregunta`);
          return;
        }
        // El «*» puede ir delante de la letra o al final de la opción.
        const alFinal = /\s\*$/.test(opcion[2]);
        const { texto: textoOpcion, codigo } = separarSufijos(
          opcion[2].replace(/\s*\*$/, ""),
        );
        actual.item.opciones.push(
          nuevaOpcion({
            texto: textoOpcion,
            esCorrecta: opcion[1] === "*" || alFinal,
            escalaClave: tipo === "opcion_unica" ? resolverEscala(codigo, n) : null,
          }),
        );
        return;
      }
    }

    cerrar();
    const { ejemplo, resto } = encabezado(linea);
    const { texto: enunciado, codigo, inverso, correcta } = separarSufijos(resto);
    if (!enunciado) return;

    let opcionCorrecta: number | null = null;
    if (correcta !== null) {
      if (!usaOpcionesComunes(tipo)) {
        errores.push(
          `Línea ${n}: «*${correcta}» solo sirve en secciones de opciones comunes`,
        );
      } else {
        opcionCorrecta = buscarOpcionComun(seccion.opcionesComunes, correcta);
        if (opcionCorrecta === null) {
          errores.push(
            `Línea ${n}: «*${correcta}» no corresponde a ninguna opción de la sección`,
          );
        }
      }
    }

    const sinEscala = tipo === "texto_abierto";
    actual = {
      linea: n,
      item: nuevoItem(nuevaClave(), tipo, {
        enunciado,
        ejemplo,
        escalaClave: sinEscala ? null : resolverEscala(codigo, n),
        inverso: usaOpcionesComunes(tipo) && opcionCorrecta === null ? inverso : false,
        opcionCorrecta,
        opciones: [],
      }),
    };
    // Sin opciones propias, la pregunta ocupa una sola línea.
    if (!usaOpcionesPropias(tipo)) cerrar();
  });
  cerrar();

  return { items, errores };
}

function recortar(s: string) {
  return s.length > 40 ? `${s.slice(0, 40)}…` : s;
}
