"use client";

import { useMemo, useState } from "react";

import { Button } from "@/frontend/components/ui/button";
import { Textarea } from "@/frontend/components/ui/textarea";
import { parsearCargaRapida, type SeccionCarga } from "@/shared/pruebas/carga-rapida";
import type { EscalaInput, ItemInput, TipoRespuesta } from "@/shared/pruebas/esquema";

const EJEMPLOS =
  " Los ejemplos de práctica empiezan con «E.1», «E.2»…; debajo, «> » y la explicación.";

const AYUDA: Record<TipoRespuesta, { texto: string; ejemplo: string }> = {
  opcion_unica: {
    texto:
      "Escribe la pregunta y debajo sus opciones con letra. Marca la correcta con * delante. Para sumar a una escala, agrega su código entre corchetes." +
      EJEMPLOS,
    ejemplo:
      "E.1 ALEGRE [V]\na) triste\n*b) contento\nc) cansado\n> Contento significa lo mismo que alegre.\n\n1. RÁPIDO [V]\na) lento\n*b) veloz\nc) alto",
  },
  seleccion_multiple: {
    texto:
      "Escribe la pregunta y debajo sus opciones con letra. Marca con * todas las correctas. Las imágenes se agregan después en cada pregunta." +
      EJEMPLOS,
    ejemplo: "1. ¿Cuáles son números pares? [E]\n*a) 4\nb) 7\n*c) 10\nd) 15",
  },
  si_no: {
    texto:
      "Una pregunta por línea. La numeración se quita sola. Código de escala entre corchetes; con «-» delante, puntúa al revés. Si la pregunta tiene respuesta correcta, agrega «*» y el comienzo de la opción (*S, *Bien, *M)." +
      EJEMPLOS,
    ejemplo:
      "1. Me gusta reparar aparatos eléctricos [R]\n2. Prefiero evitar las discusiones [-E]\n3. 12 + 25 + 40 = 77 [N] *B",
  },
  likert: {
    texto:
      "Una pregunta por línea. La numeración se quita sola. Código de escala entre corchetes; con «-» delante, la pregunta puntúa al revés.",
    ejemplo:
      "1. Diseñar la decoración de un espacio [A]\n2. Llevar la contabilidad de una empresa [C]",
  },
  texto_abierto: {
    texto: "Una pregunta por línea.",
    ejemplo:
      "¿Cuáles son tus principales fortalezas?\n¿Qué te gustaría estar haciendo en cinco años?",
  },
  lista_palabras: {
    texto:
      "Una consigna por línea; el evaluado responde con una palabra por renglón. Código de escala entre corchetes.",
    ejemplo:
      "Escribe todas las palabras que recuerdes que empiecen con la letra indicada [F]",
  },
};

export function CargaRapida({
  seccion,
  escalas,
  onAgregar,
  onCerrar,
}: {
  seccion: SeccionCarga;
  escalas: EscalaInput[];
  onAgregar: (items: ItemInput[]) => void;
  onCerrar: () => void;
}) {
  const [texto, setTexto] = useState("");
  // Vista previa sin generar claves reales; las claves se crean al confirmar.
  const previa = useMemo(
    () => parsearCargaRapida(texto, seccion, escalas, () => "previa"),
    [texto, seccion, escalas],
  );
  const ayuda = AYUDA[seccion.tipoRespuesta];
  const ejemplos = previa.items.filter((i) => i.ejemplo).length;
  const preguntas = previa.items.length - ejemplos;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed border-umss-blue-200 bg-umss-blue-50/50 p-4">
      <div>
        <p className="text-sm font-medium">Carga rápida</p>
        <p className="text-xs text-muted-foreground">{ayuda.texto}</p>
      </div>
      <Textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={ayuda.ejemplo}
        className="min-h-40 font-mono text-xs md:text-xs"
        aria-label="Preguntas a agregar"
        autoFocus
      />
      {previa.errores.length > 0 && (
        <ul className="list-disc pl-5 text-xs text-destructive">
          {previa.errores.slice(0, 8).map((e) => (
            <li key={e}>{e}</li>
          ))}
          {previa.errores.length > 8 && <li>… y {previa.errores.length - 8} más</li>}
        </ul>
      )}
      <div className="flex items-center justify-end gap-2">
        <span className="mr-auto text-xs text-muted-foreground">
          {preguntas === 1 ? "1 pregunta detectada" : `${preguntas} preguntas detectadas`}
          {ejemplos > 0 && ` y ${ejemplos} ${ejemplos === 1 ? "ejemplo" : "ejemplos"}`}
        </span>
        <Button variant="ghost" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button
          disabled={previa.items.length === 0 || previa.errores.length > 0}
          onClick={() => {
            onAgregar(parsearCargaRapida(texto, seccion, escalas).items);
            setTexto("");
            onCerrar();
          }}
        >
          Agregar {previa.items.length || ""}{" "}
          {previa.items.length === 1 ? "pregunta" : "preguntas"}
        </Button>
      </div>
    </div>
  );
}
