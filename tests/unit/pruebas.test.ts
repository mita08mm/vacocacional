import { describe, expect, it } from "vitest";

import { parsearCargaRapida } from "@/shared/pruebas/carga-rapida";
import {
  archivoPruebaSchema,
  erroresParaPublicar,
  normalizarPrueba,
  pruebaSchema,
  type PruebaInput,
} from "@/shared/pruebas/esquema";
import {
  calcularPuntajes,
  normalizarPalabra,
  revisarPalabras,
} from "@/shared/pruebas/puntaje";
import {
  nuevaEscala,
  nuevaOpcion as op,
  nuevoItem,
  PLANTILLAS_OPCIONES,
  pruebaVacia,
} from "@/shared/pruebas/plantillas";

const escalas = [
  { ...nuevaEscala("e-r"), codigo: "R", nombre: "Realista" },
  { ...nuevaEscala("e-s"), codigo: "S", nombre: "Social" },
];

/** Sección mínima para la carga rápida. */
const sec = (
  tipoRespuesta: Parameters<typeof parsearCargaRapida>[1]["tipoRespuesta"],
  opcionesComunes = PLANTILLAS_OPCIONES[0].opciones,
) => ({ tipoRespuesta, opcionesComunes });

function contador() {
  let n = 0;
  return () => `k${++n}`;
}

describe("carga rápida", () => {
  it("separa una pregunta por línea, quita la numeración y asigna escalas", () => {
    const r = parsearCargaRapida(
      "1. Me gusta reparar motores [R]\n\n2) Ayudo a mis compañeros [s]\n3 - Prefiero estar solo [-S]\nSin escala",
      sec("si_no"),
      escalas,
      contador(),
    );
    expect(r.errores).toEqual([]);
    expect(r.items.map((i) => [i.enunciado, i.escalaClave, i.inverso])).toEqual([
      ["Me gusta reparar motores", "e-r", false],
      ["Ayudo a mis compañeros", "e-s", false],
      ["Prefiero estar solo", "e-s", true],
      ["Sin escala", null, false],
    ]);
  });

  it("informa códigos de escala inexistentes con su número de línea", () => {
    const r = parsearCargaRapida(
      "Pregunta uno [R]\nPregunta dos [X]",
      sec("likert"),
      escalas,
      contador(),
    );
    expect(r.errores).toEqual(["Línea 2: la escala «X» no existe en la prueba"]);
  });

  it("agrupa opciones con letra bajo su pregunta y detecta la correcta", () => {
    const r = parsearCargaRapida(
      "1. ¿Sinónimo de ALEGRE? [R]\na) triste\n*b) contento\nc) cansado\n2. ¿2 + 2?\na. 3\nb. 4 *",
      sec("opcion_unica"),
      escalas,
      contador(),
    );
    expect(r.errores).toEqual([]);
    expect(r.items).toHaveLength(2);
    expect(r.items[0].escalaClave).toBe("e-r");
    expect(r.items[0].opciones.map((o) => [o.texto, o.esCorrecta])).toEqual([
      ["triste", false],
      ["contento", true],
      ["cansado", false],
    ]);
    expect(r.items[1].opciones.map((o) => [o.texto, o.esCorrecta])).toEqual([
      ["3", false],
      ["4", true],
    ]);
  });

  it("señala preguntas con menos de dos opciones y opciones sueltas", () => {
    const r = parsearCargaRapida(
      "a) suelta\nPregunta\na) única",
      sec("opcion_unica"),
      escalas,
      contador(),
    );
    expect(r.errores).toHaveLength(2);
    expect(r.errores[0]).toMatch(/^Línea 1: hay una opción antes/);
    expect(r.errores[1]).toMatch(/^Línea 2: .*menos de dos opciones/);
  });

  it("en opción única con elección forzada, cada opción apunta a su escala", () => {
    const r = parsearCargaRapida(
      "¿Qué prefieres?\na) Arreglar una bici [R]\nb) Enseñar a leer [S]",
      sec("opcion_unica"),
      escalas,
      contador(),
    );
    expect(r.items[0].opciones.map((o) => o.escalaClave)).toEqual(["e-r", "e-s"]);
  });
});

function pruebaDeEjemplo(): PruebaInput {
  return {
    ...pruebaVacia(),
    nombre: "Ejemplo",
    escalas,
    secciones: [
      {
        clave: "s1",
        titulo: "Intereses",
        instrucciones: "",
        tiempoLimiteSeg: null,
        tipoRespuesta: "likert",
        opcionesComunes: [
          { texto: "Me gusta", valor: 2 },
          { texto: "Indiferente", valor: 1 },
          { texto: "No me gusta", valor: 0 },
        ],
        letra: null,
        items: [
          nuevoItem("i1", "likert", {
            enunciado: "a",
            escalaClave: "e-r",
            inverso: false,
          }),
          nuevoItem("i2", "likert", {
            enunciado: "b",
            escalaClave: "e-r",
            inverso: true,
          }),
          nuevoItem("i3", "likert", {
            enunciado: "c",
            escalaClave: "e-s",
            inverso: false,
          }),
        ],
      },
      {
        clave: "s2",
        titulo: "Razonamiento",
        instrucciones: "",
        tiempoLimiteSeg: 300,
        tipoRespuesta: "opcion_unica",
        opcionesComunes: [],
        letra: null,
        items: [
          nuevoItem("i4", "opcion_unica", {
            enunciado: "2 + 2",
            escalaClave: "e-s",
            opciones: [
              op({ texto: "3", valor: 1, esCorrecta: false, escalaClave: null }),
              op({ texto: "4", valor: 1, esCorrecta: true, escalaClave: null }),
            ],
          }),
          nuevoItem("i5", "opcion_unica", {
            enunciado: "¿Qué prefieres?",
            escalaClave: null,
            opciones: [
              op({ texto: "Motores", valor: 2, esCorrecta: false, escalaClave: "e-r" }),
              op({ texto: "Personas", valor: 2, esCorrecta: false, escalaClave: "e-s" }),
            ],
          }),
        ],
      },
      {
        clave: "s3",
        titulo: "FODA",
        instrucciones: "",
        tiempoLimiteSeg: null,
        tipoRespuesta: "texto_abierto",
        opcionesComunes: [],
        letra: null,
        items: [
          nuevoItem("i6", "likert", {
            enunciado: "Fortalezas",
            escalaClave: null,
            inverso: false,
          }),
        ],
      },
    ],
  };
}

describe("calificación", () => {
  it("suma valores Likert, refleja los inversos, cuenta aciertos y elección forzada", () => {
    const r = calcularPuntajes(pruebaDeEjemplo(), {
      i1: 0, // Me gusta → 2 a R
      i2: 0, // Me gusta en inversa → 0 a R
      i3: 1, // Indiferente → 1 a S
      i4: 1, // correcta → +1 a S
      i5: 0, // Motores → +2 a R
      i6: "Soy constante",
    });
    const porCodigo = Object.fromEntries(
      r.escalas.map((e) => [e.codigo, [e.puntaje, e.maximo]]),
    );
    expect(porCodigo).toEqual({ R: [4, 6], S: [2, 5] });
    expect(r.aciertos).toBe(1);
    expect(r.preguntasConRespuestaCorrecta).toBe(1);
    expect(r.respondidas).toBe(6);
    expect(r.total).toBe(6);
  });

  it("sin respuestas, todo puntúa cero", () => {
    const r = calcularPuntajes(pruebaDeEjemplo(), {});
    expect(r.escalas.every((e) => e.puntaje === 0)).toBe(true);
    expect(r.respondidas).toBe(0);
  });
});

describe("validación", () => {
  it("acepta una prueba bien formada y la exporta/importa sin pérdidas", () => {
    const prueba = pruebaDeEjemplo();
    expect(pruebaSchema.parse(prueba)).toEqual(prueba);
    const archivo = JSON.parse(
      JSON.stringify({ formato: "vocacional/prueba", version: 1, prueba }),
    );
    expect(archivoPruebaSchema.parse(archivo).prueba).toEqual(prueba);
  });

  it("rechaza códigos de escala repetidos y referencias a escalas inexistentes", () => {
    const prueba = pruebaDeEjemplo();
    prueba.escalas = [
      ...prueba.escalas,
      { ...nuevaEscala("e-r2"), codigo: "r", nombre: "Otra" },
    ];
    prueba.secciones[0].items[0].escalaClave = "no-existe";
    const r = pruebaSchema.safeParse(prueba);
    expect(r.success).toBe(false);
    const mensajes = r.error!.issues.map((i) => i.message);
    expect(mensajes).toContain("El código de escala «R» está repetido");
    expect(mensajes).toContain(
      "Sección 1 («Intereses»), pregunta 1: la escala asignada no existe",
    );
  });

  it("exige dos opciones y una sola correcta en opción única", () => {
    const prueba = pruebaDeEjemplo();
    prueba.secciones[1].items[0].opciones = [
      op({ texto: "4", valor: 1, esCorrecta: true, escalaClave: null }),
    ];
    prueba.secciones[1].items[1].opciones.forEach((o) => (o.esCorrecta = true));
    const mensajes = pruebaSchema.safeParse(prueba).error!.issues.map((i) => i.message);
    expect(
      mensajes.some((m) => m.includes("pregunta 1: necesita al menos dos opciones")),
    ).toBe(true);
    expect(
      mensajes.some((m) =>
        m.includes("pregunta 2: solo puede haber una respuesta correcta"),
      ),
    ).toBe(true);
  });

  it("para publicar exige secciones y que ninguna esté vacía", () => {
    expect(erroresParaPublicar({ ...pruebaVacia(), nombre: "x" })).toEqual([
      "La prueba no tiene secciones",
    ]);
    const prueba = pruebaDeEjemplo();
    prueba.secciones[2].items = [];
    expect(erroresParaPublicar(prueba)).toEqual([
      "Sección 3 («FODA»): no tiene preguntas",
    ]);
  });

  it("al normalizar descarta lo que no aplica al tipo de respuesta", () => {
    const prueba = pruebaDeEjemplo();
    prueba.secciones[0].tipoRespuesta = "texto_abierto";
    const n = normalizarPrueba(prueba);
    expect(n.secciones[0].opcionesComunes).toEqual([]);
    expect(n.secciones[0].items.every((i) => i.escalaClave === null && !i.inverso)).toBe(
      true,
    );
  });
});

describe("carga rápida · PMA", () => {
  it("lee la clave «*X» en opciones comunes sin confundirla con la escala", () => {
    const r = parsearCargaRapida(
      "1. 12 + 25 + 40 = 77 [R] *B\n2. 10 + 5 + 3 = 19 *mal [R]\n3. 4 + 4 = 8 *2",
      sec("si_no", PLANTILLAS_OPCIONES[1].opciones),
      escalas,
      contador(),
    );
    expect(r.errores).toEqual([]);
    expect(r.items.map((i) => [i.enunciado, i.opcionCorrecta, i.escalaClave])).toEqual([
      ["12 + 25 + 40 = 77", 0, "e-r"],
      ["10 + 5 + 3 = 19", 1, "e-r"],
      ["4 + 4 = 8", 1, null],
    ]);
  });

  it("no toma «12 - 5» como numeración y avisa claves que no existen", () => {
    const r = parsearCargaRapida(
      "12 - 5 = 7 *B\n3.5 + 1 = 4.5 *X",
      sec("si_no", PLANTILLAS_OPCIONES[1].opciones),
      escalas,
      contador(),
    );
    expect(r.items.map((i) => i.enunciado)).toEqual(["12 - 5 = 7", "3.5 + 1 = 4.5"]);
    expect(r.errores).toEqual([
      "Línea 2: «*X» no corresponde a ninguna opción de la sección",
    ]);
  });

  it("reconoce ejemplos «E.1» con su explicación «>»", () => {
    const r = parsearCargaRapida(
      "E.1 ALEGRE\na) triste\n*b) contento\n> Contento significa lo mismo.\n1. RÁPIDO\n*a) veloz\nb) lento",
      sec("opcion_unica"),
      escalas,
      contador(),
    );
    expect(r.errores).toEqual([]);
    expect(r.items.map((i) => [i.enunciado, i.ejemplo, i.explicacion])).toEqual([
      ["ALEGRE", true, "Contento significa lo mismo."],
      ["RÁPIDO", false, ""],
    ]);
  });

  it("rechaza una explicación que no va debajo de un ejemplo", () => {
    const r = parsearCargaRapida(
      "1. Pregunta\n> suelta",
      sec("si_no"),
      escalas,
      contador(),
    );
    expect(r.errores).toEqual(["Línea 2: la explicación «>» va debajo de un ejemplo"]);
  });

  it("en selección múltiple acepta varias correctas y exige al menos una", () => {
    const r = parsearCargaRapida(
      "1. Figuras iguales\n*a) uno\nb) dos\n*c) tres\n2. Sin marcar\na) x\nb) y",
      sec("seleccion_multiple"),
      escalas,
      contador(),
    );
    expect(r.items[0].opciones.map((o) => o.esCorrecta)).toEqual([true, false, true]);
    expect(r.errores).toEqual([
      "Línea 5: la pregunta «Sin marcar» no tiene ninguna opción marcada con *",
    ]);
  });
});

/** Prueba con el formato del PMA, con contenido propio (no del instrumento). */
function pruebaTipoPma(): PruebaInput {
  const v = { ...nuevaEscala("v"), codigo: "V", nombre: "Verbal" };
  const n = {
    ...nuevaEscala("n"),
    codigo: "N",
    nombre: "Numérico",
    penalizacionError: 1,
  };
  const e = {
    ...nuevaEscala("e"),
    codigo: "E",
    nombre: "Espacial",
    penalizacionError: 1,
  };
  const f = { ...nuevaEscala("f"), codigo: "F", nombre: "Fluidez" };
  const seccion = (
    clave: string,
    tipoRespuesta: PruebaInput["secciones"][number]["tipoRespuesta"],
  ) => ({
    clave,
    titulo: clave,
    instrucciones: "",
    tiempoLimiteSeg: 300,
    tipoRespuesta,
    opcionesComunes: [] as { texto: string; valor: number }[],
    letra: null as string | null,
    items: [] as PruebaInput["secciones"][number]["items"],
  });
  const opciones = (correctas: number[], total: number) =>
    Array.from({ length: total }, (_, k) =>
      op({ texto: String(k + 1), esCorrecta: correctas.includes(k) }),
    );

  const sv = seccion("V", "opcion_unica");
  sv.items = [
    nuevoItem("v0", "opcion_unica", {
      enunciado: "Ej",
      ejemplo: true,
      escalaClave: "v",
      opciones: opciones([0], 4),
    }),
    nuevoItem("v1", "opcion_unica", {
      enunciado: "A",
      escalaClave: "v",
      opciones: opciones([1], 4),
    }),
    nuevoItem("v2", "opcion_unica", {
      enunciado: "B",
      escalaClave: "v",
      opciones: opciones([2], 4),
    }),
  ];
  const sn = seccion("N", "si_no");
  sn.opcionesComunes = PLANTILLAS_OPCIONES[1].opciones;
  sn.items = [0, 1, 0].map((correcta, k) =>
    nuevoItem(`n${k}`, "si_no", {
      enunciado: `suma ${k}`,
      escalaClave: "n",
      opcionCorrecta: correcta,
    }),
  );
  const se = seccion("E", "seleccion_multiple");
  se.items = [
    nuevoItem("e1", "seleccion_multiple", {
      enunciado: "Fig",
      escalaClave: "e",
      opciones: opciones([0, 2, 5], 6),
    }),
  ];
  const sf = seccion("F", "lista_palabras");
  sf.items = [
    nuevoItem("f1", "lista_palabras", { enunciado: "Palabras", escalaClave: "f" }),
  ];

  return {
    ...pruebaVacia(),
    nombre: "Tipo PMA",
    tipo: "aptitudes",
    escalas: [v, n, e, f],
    secciones: [sv, sn, se, sf],
  };
}

describe("calificación · PMA", () => {
  it("aplica la fórmula por escala, ignora ejemplos y puntúa selección múltiple por opción", () => {
    const r = calcularPuntajes(
      pruebaTipoPma(),
      {
        v0: 3, // ejemplo: no cuenta
        v1: 1, // acierto
        v2: 0, // error, pero V no resta
        n0: 0, // acierto
        n1: 0, // error
        // n2 sin responder: no es error
        e1: [0, 2, 3], // 2 aciertos, 1 error
        f1: ["Sapo", "sapo", "Árbol", "sol", "  ", "silla"],
      },
      { letras: { F: "s" }, anuladas: { f1: ["silla"] } },
    );
    const pb = Object.fromEntries(
      r.escalas.map((e) => [e.codigo, [e.aciertos, e.errores, e.puntaje, e.maximo]]),
    );
    expect(pb).toEqual({
      V: [1, 1, 1, 2],
      N: [1, 1, 0, 3],
      E: [2, 1, 1, 3],
      F: [2, 0, 2, null],
    });
    expect(r.total).toBe(7);
    expect(r.respondidas).toBe(6);
  });

  it("la letra fija de la sección manda sobre la dictada", () => {
    const prueba = pruebaTipoPma();
    prueba.secciones[3].letra = "a";
    const r = calcularPuntajes(prueba, { f1: ["árbol", "sol"] }, { letras: { F: "s" } });
    expect(r.escalas.find((e) => e.codigo === "F")?.puntaje).toBe(1);
  });

  it("revisa palabras: sin tildes, conserva la ñ, marca repetidas y otras letras", () => {
    expect(normalizarPalabra(" ¡Ñandú! ")).toBe("ñandu");
    expect(
      revisarPalabras(["Nube", "ñandú", "nube", "Níspero", "nada"], "n", ["nada"]).map(
        (p) => [p.texto, p.estado],
      ),
    ).toEqual([
      ["Nube", "valida"],
      ["ñandú", "otra_letra"],
      ["nube", "repetida"],
      ["Níspero", "valida"],
      ["nada", "anulada"],
    ]);
  });
});

describe("validación · PMA", () => {
  it("acepta la prueba tipo PMA y valida claves y selección múltiple", () => {
    const prueba = pruebaTipoPma();
    expect(pruebaSchema.safeParse(prueba).success).toBe(true);

    prueba.secciones[1].items[0].opcionCorrecta = 5;
    prueba.secciones[2].items[0].opciones.forEach((o) => (o.esCorrecta = false));
    const mensajes = pruebaSchema.safeParse(prueba).error!.issues.map((i) => i.message);
    expect(mensajes).toContain(
      "Sección 2 («N»), pregunta 1: la respuesta correcta no es una de las opciones",
    );
    expect(mensajes).toContain(
      "Sección 3 («E»), pregunta 1: marca al menos una opción correcta",
    );
  });

  it("numera ejemplos aparte y exige preguntas reales para publicar", () => {
    const prueba = pruebaTipoPma();
    prueba.secciones[0].items = prueba.secciones[0].items.filter((i) => i.ejemplo);
    expect(erroresParaPublicar(prueba)).toEqual(["Sección 1 («V»): no tiene preguntas"]);
  });

  it("acepta opciones solo con imagen y rechaza ids de imagen inválidos", () => {
    const prueba = pruebaTipoPma();
    const id = "a".repeat(64);
    prueba.secciones[2].items[0].opciones[0] = op({ imagen: id, esCorrecta: true });
    expect(pruebaSchema.safeParse(prueba).success).toBe(true);
    prueba.secciones[2].items[0].imagen = "../../etc/passwd";
    expect(pruebaSchema.safeParse(prueba).success).toBe(false);
  });

  it("al normalizar pone los ejemplos primero y limpia lo que no aplica", () => {
    const prueba = pruebaTipoPma();
    const [ejemplo, ...resto] = prueba.secciones[0].items;
    prueba.secciones[0].items = [...resto, { ...ejemplo, explicacion: "porque sí" }];
    prueba.secciones[1].items[0].inverso = true;
    prueba.secciones[1].items[1].explicacion = "no es ejemplo";
    prueba.secciones[0].letra = "x";
    const n = normalizarPrueba(prueba);
    expect(n.secciones[0].items[0].clave).toBe("v0");
    expect(n.secciones[0].items[0].explicacion).toBe("porque sí");
    expect(n.secciones[0].letra).toBeNull();
    expect(n.secciones[1].items[0].inverso).toBe(false);
    expect(n.secciones[1].items[1].explicacion).toBe("");
  });

  it("el archivo de exportación v2 lleva las imágenes", () => {
    const prueba = pruebaTipoPma();
    const id = "b".repeat(64);
    const archivo = archivoPruebaSchema.parse({
      formato: "vocacional/prueba",
      version: 2,
      prueba,
      imagenes: { [id]: { tipo: "image/png", datos: "iVBORw0KGgo=" } },
    });
    expect(Object.keys(archivo.imagenes)).toEqual([id]);
    expect(() =>
      archivoPruebaSchema.parse({
        ...archivo,
        imagenes: { [id]: { tipo: "image/svg+xml", datos: "x" } },
      }),
    ).toThrow();
  });
});
