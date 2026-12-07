import type {
  EscalaInput,
  ItemInput,
  OpcionComunInput,
  OpcionInput,
  PruebaInput,
  SeccionInput,
  TipoRespuesta,
} from "./esquema";

/** Opciones habituales para las secciones de opciones comunes. */
export const PLANTILLAS_OPCIONES: { nombre: string; opciones: OpcionComunInput[] }[] = [
  {
    nombre: "Sí / No",
    opciones: [
      { texto: "Sí", valor: 1 },
      { texto: "No", valor: 0 },
    ],
  },
  {
    nombre: "Bien / Mal",
    opciones: [
      { texto: "Bien", valor: 1 },
      { texto: "Mal", valor: 0 },
    ],
  },
  {
    nombre: "Me gusta / Indiferente / No me gusta",
    opciones: [
      { texto: "Me gusta", valor: 2 },
      { texto: "Indiferente", valor: 1 },
      { texto: "No me gusta", valor: 0 },
    ],
  },
  {
    nombre: "Likert de 5 puntos",
    opciones: [
      { texto: "Totalmente de acuerdo", valor: 5 },
      { texto: "De acuerdo", valor: 4 },
      { texto: "Ni de acuerdo ni en desacuerdo", valor: 3 },
      { texto: "En desacuerdo", valor: 2 },
      { texto: "Totalmente en desacuerdo", valor: 1 },
    ],
  },
];

export function opcionesPorDefecto(tipo: TipoRespuesta): OpcionComunInput[] {
  if (tipo === "si_no") return PLANTILLAS_OPCIONES[0].opciones;
  if (tipo === "likert") return PLANTILLAS_OPCIONES[2].opciones;
  return [];
}

export function nuevaSeccion(clave: string, numero: number): SeccionInput {
  return {
    clave,
    titulo: `Sección ${numero}`,
    instrucciones: "",
    tiempoLimiteSeg: null,
    tipoRespuesta: "si_no",
    opcionesComunes: opcionesPorDefecto("si_no"),
    letra: null,
    items: [],
  };
}

export function nuevaOpcion(patch: Partial<OpcionInput> = {}): OpcionInput {
  return {
    texto: "",
    imagen: null,
    valor: 1,
    esCorrecta: false,
    escalaClave: null,
    ...patch,
  };
}

export function nuevoItem(
  clave: string,
  tipo: TipoRespuesta,
  patch: Partial<ItemInput> = {},
): ItemInput {
  const conOpciones = tipo === "opcion_unica" || tipo === "seleccion_multiple";
  return {
    clave,
    enunciado: "",
    imagen: null,
    escalaClave: null,
    inverso: false,
    opcionCorrecta: null,
    ejemplo: false,
    explicacion: "",
    opciones: conOpciones ? [0, 1, 2].map(() => nuevaOpcion()) : [],
    ...patch,
  };
}

export function nuevaEscala(clave: string): EscalaInput {
  return { clave, codigo: "", nombre: "", descripcion: "", penalizacionError: 0 };
}

export function pruebaVacia(): PruebaInput {
  return {
    nombre: "",
    sigla: "",
    descripcion: "",
    tipo: "intereses",
    instrucciones: "",
    edadMinima: null,
    escalas: [],
    secciones: [],
  };
}
