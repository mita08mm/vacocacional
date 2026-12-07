import { usaOpcionesComunes, type PruebaInput } from "./esquema";

/**
 * Respuesta a una pregunta:
 * - opción única, Sí/No, Likert: índice de la opción elegida;
 * - selección múltiple: índices de las opciones marcadas;
 * - respuesta abierta: el texto escrito;
 * - lista de palabras: las palabras escritas, una por renglón.
 */
export type Respuesta = number | number[] | string | string[];
export type Respuestas = Record<string, Respuesta | undefined>;

export type Revision = {
  /** Letra de cada sección de lista de palabras, si la dictó el examinador al aplicar. */
  letras?: Record<string, string>;
  /** Palabras (normalizadas) que el evaluador anuló, por pregunta. */
  anuladas?: Record<string, string[]>;
};

export type PuntajeEscala = {
  clave: string;
  codigo: string;
  nombre: string;
  /** Suma de valores de opciones (Sí/No, Likert, elección forzada). */
  puntos: number;
  aciertos: number;
  errores: number;
  penalizacionError: number;
  /** P.B. = puntos + aciertos − penalización × errores. */
  puntaje: number;
  /** Puntaje más alto posible; null si no tiene tope (lista de palabras). */
  maximo: number | null;
};

export type ResultadoPuntaje = {
  escalas: PuntajeEscala[];
  aciertos: number;
  errores: number;
  preguntasConRespuestaCorrecta: number;
  respondidas: number;
  /** Preguntas que puntúan (sin contar los ejemplos). */
  total: number;
};

/**
 * Puntaje bruto por escala. Los ejemplos de práctica nunca puntúan.
 * - Sí/No y Likert sin respuesta correcta: suman el valor de la opción elegida
 *   (si la pregunta es inversa, el valor se refleja: máx + mín − valor).
 * - Sí/No y Likert con respuesta correcta, y opción única con correcta:
 *   acierto o error (sin responder no es error).
 * - Opción única cuyas opciones apuntan a escalas (elección forzada):
 *   la opción elegida suma su valor a su propia escala.
 * - Selección múltiple: cada opción correcta marcada es un acierto y cada
 *   incorrecta marcada, un error. La pregunta está bien si coincide exactamente.
 * - Lista de palabras: cada palabra válida es un acierto (ver `revisarPalabras`).
 * - Respuestas abiertas: no puntúan; las revisa el evaluador.
 */
export function calcularPuntajes(
  prueba: PruebaInput,
  respuestas: Respuestas,
  revision: Revision = {},
): ResultadoPuntaje {
  type Acumulado = Omit<PuntajeEscala, "puntaje">;
  const escalas = new Map<string, Acumulado>(
    prueba.escalas.map((e) => [
      e.clave,
      {
        clave: e.clave,
        codigo: e.codigo,
        nombre: e.nombre,
        puntos: 0,
        aciertos: 0,
        errores: 0,
        penalizacionError: e.penalizacionError,
        maximo: 0,
      },
    ]),
  );
  const escala = (clave: string | null) => (clave ? escalas.get(clave) : undefined);
  const sumarMaximo = (e: Acumulado | undefined, n: number | null) => {
    if (!e) return;
    e.maximo = e.maximo === null || n === null ? null : e.maximo + n;
  };

  let aciertos = 0;
  let errores = 0;
  let conCorrecta = 0;
  let respondidas = 0;
  let total = 0;

  /** Registra acierto o error de una pregunta con clave. */
  const calificar = (clave: string | null, respondida: boolean, acierta: boolean) => {
    conCorrecta += 1;
    const e = escala(clave);
    sumarMaximo(e, 1);
    if (!respondida) return;
    if (acierta) {
      aciertos += 1;
      if (e) e.aciertos += 1;
    } else {
      errores += 1;
      if (e) e.errores += 1;
    }
  };

  for (const seccion of prueba.secciones) {
    const valores = seccion.opcionesComunes.map((o) => o.valor);
    const min = valores.length ? Math.min(...valores) : 0;
    const max = valores.length ? Math.max(...valores) : 0;
    const letra = seccion.letra ?? revision.letras?.[seccion.clave] ?? null;

    for (const item of seccion.items) {
      if (item.ejemplo) continue;
      total += 1;
      const r = respuestas[item.clave];
      if (estaRespondida(r)) respondidas += 1;

      if (usaOpcionesComunes(seccion.tipoRespuesta)) {
        const elegida = typeof r === "number" ? r : undefined;
        if (item.opcionCorrecta !== null) {
          calificar(
            item.escalaClave,
            elegida !== undefined,
            elegida === item.opcionCorrecta,
          );
          continue;
        }
        const opcion =
          elegida !== undefined ? seccion.opcionesComunes[elegida] : undefined;
        const valor = opcion
          ? item.inverso
            ? max + min - opcion.valor
            : opcion.valor
          : 0;
        const e = escala(item.escalaClave);
        if (e) e.puntos += valor;
        sumarMaximo(e, max);
        continue;
      }

      if (seccion.tipoRespuesta === "opcion_unica") {
        const elegida = typeof r === "number" ? item.opciones[r] : undefined;
        if (item.opciones.some((o) => o.esCorrecta)) {
          calificar(
            item.escalaClave,
            elegida !== undefined,
            Boolean(elegida?.esCorrecta),
          );
        }
        // Elección forzada: cada escala que aparece en las opciones puede recibir puntos.
        const maximoPorEscala = new Map<string, number>();
        for (const o of item.opciones) {
          if (!o.escalaClave) continue;
          maximoPorEscala.set(
            o.escalaClave,
            Math.max(maximoPorEscala.get(o.escalaClave) ?? 0, o.valor),
          );
        }
        for (const [clave, maximo] of maximoPorEscala) {
          const e = escala(clave);
          if (e && elegida?.escalaClave === clave) e.puntos += elegida.valor;
          sumarMaximo(e, maximo);
        }
        continue;
      }

      if (seccion.tipoRespuesta === "seleccion_multiple") {
        const marcadas = new Set(
          Array.isArray(r) ? r.filter((x) => typeof x === "number") : [],
        );
        const correctas = item.opciones.flatMap((o, i) => (o.esCorrecta ? [i] : []));
        let bien = 0;
        let mal = 0;
        item.opciones.forEach((o, i) => {
          if (!marcadas.has(i)) return;
          if (o.esCorrecta) bien += 1;
          else mal += 1;
        });
        const e = escala(item.escalaClave);
        sumarMaximo(e, correctas.length);
        if (e) {
          e.aciertos += bien;
          e.errores += mal;
        }
        conCorrecta += 1;
        if (marcadas.size > 0) {
          if (mal === 0 && bien === correctas.length) aciertos += 1;
          else errores += 1;
        }
        continue;
      }

      if (seccion.tipoRespuesta === "lista_palabras") {
        const palabras = Array.isArray(r) ? r.filter((x) => typeof x === "string") : [];
        const validas = revisarPalabras(
          palabras,
          letra,
          revision.anuladas?.[item.clave],
        ).filter((p) => p.estado === "valida").length;
        const e = escala(item.escalaClave);
        sumarMaximo(e, null);
        if (e) e.aciertos += validas;
      }
    }
  }

  return {
    escalas: [...escalas.values()].map((e) => ({
      ...e,
      puntaje: redondear(e.puntos + e.aciertos - e.penalizacionError * e.errores),
    })),
    aciertos,
    errores,
    preguntasConRespuestaCorrecta: conCorrecta,
    respondidas,
    total,
  };
}

export function estaRespondida(r: Respuesta | undefined): boolean {
  if (typeof r === "number") return true;
  if (typeof r === "string") return r.trim() !== "";
  if (Array.isArray(r))
    return r.some((x) => (typeof x === "string" ? x.trim() !== "" : true));
  return false;
}

/** Fórmula legible del P.B. de una escala, para mostrar al evaluador. */
export function formulaPuntaje(penalizacionError: number): string {
  if (penalizacionError === 0) return "Aciertos";
  if (penalizacionError === 1) return "Aciertos − errores";
  return `Aciertos − ${formatear(penalizacionError)} × errores`;
}

export type EstadoPalabra = "valida" | "repetida" | "otra_letra" | "anulada";
export type PalabraRevisada = { texto: string; normal: string; estado: EstadoPalabra };

/**
 * Normaliza una palabra para compararla: minúsculas, sin tildes ni diéresis
 * (la ñ se conserva) y sin signos al principio o al final.
 */
export function normalizarPalabra(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/ñ/g, "ñ")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

/**
 * Conteo asistido de una lista de palabras: descarta las que no empiezan con
 * la letra, las repetidas y las que el evaluador anuló. Sin letra, solo
 * descarta repetidas y anuladas.
 */
export function revisarPalabras(
  palabras: string[],
  letra: string | null,
  anuladas: string[] = [],
): PalabraRevisada[] {
  const inicial = letra ? normalizarPalabra(letra) : null;
  const anuladasSet = new Set(anuladas.map(normalizarPalabra));
  const vistas = new Set<string>();
  const resultado: PalabraRevisada[] = [];
  for (const texto of palabras) {
    const normal = normalizarPalabra(texto);
    if (!normal) continue;
    let estado: EstadoPalabra = "valida";
    if (inicial && !normal.startsWith(inicial)) estado = "otra_letra";
    else if (vistas.has(normal)) estado = "repetida";
    else if (anuladasSet.has(normal)) estado = "anulada";
    vistas.add(normal);
    resultado.push({ texto: texto.trim(), normal, estado });
  }
  return resultado;
}

function redondear(n: number) {
  return Math.round(n * 100) / 100;
}

function formatear(n: number) {
  return n.toLocaleString("es", { maximumFractionDigits: 2 });
}
