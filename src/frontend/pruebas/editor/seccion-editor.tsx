"use client";

import { memo, useCallback, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  GraduationCap,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Textarea } from "@/frontend/components/ui/textarea";
import {
  ETIQUETA_TIPO_RESPUESTA,
  TIPOS_RESPUESTA,
  usaOpcionesComunes,
  usaOpcionesPropias,
  type EscalaInput,
  type ItemInput,
  type SeccionInput,
  type TipoRespuesta,
} from "@/shared/pruebas/esquema";
import {
  nuevoItem,
  opcionesPorDefecto,
  PLANTILLAS_OPCIONES,
} from "@/shared/pruebas/plantillas";
import { nuevaClave } from "@/shared/utils/clave";

import { Campo, enteroONull, Panel, Select } from "./campos";
import { CargaRapida } from "./carga-rapida";
import { ItemEditor } from "./item-editor";

type Props = {
  seccion: SeccionInput;
  numero: number;
  esPrimera: boolean;
  esUltima: boolean;
  escalas: EscalaInput[];
  onCambiar: (clave: string, fn: (s: SeccionInput) => SeccionInput) => void;
  onMover: (clave: string, delta: -1 | 1) => void;
  onEliminar: (clave: string) => void;
};

export const SeccionEditor = memo(function SeccionEditor({
  seccion,
  numero,
  esPrimera,
  esUltima,
  escalas,
  onCambiar,
  onMover,
  onEliminar,
}: Props) {
  const [cargaRapida, setCargaRapida] = useState(false);
  const { clave } = seccion;
  const cambiar = (patch: Partial<SeccionInput>) =>
    onCambiar(clave, (s) => ({ ...s, ...patch }));

  const cambiarItem = useCallback(
    (itemClave: string, fn: (i: ItemInput) => ItemInput) =>
      onCambiar(clave, (s) => ({
        ...s,
        items: s.items.map((i) => (i.clave === itemClave ? fn(i) : i)),
      })),
    [onCambiar, clave],
  );
  const moverItem = useCallback(
    (itemClave: string, delta: -1 | 1) =>
      onCambiar(clave, (s) => ({ ...s, items: mover(s.items, itemClave, delta) })),
    [onCambiar, clave],
  );
  const eliminarItem = useCallback(
    (itemClave: string) =>
      onCambiar(clave, (s) => ({
        ...s,
        items: s.items.filter((i) => i.clave !== itemClave),
      })),
    [onCambiar, clave],
  );

  function cambiarTipo(tipo: TipoRespuesta) {
    const pierdeOpciones =
      usaOpcionesPropias(seccion.tipoRespuesta) &&
      !usaOpcionesPropias(tipo) &&
      seccion.items.some((i) => i.opciones.length > 0);
    if (
      pierdeOpciones &&
      !window.confirm(
        "Las opciones propias de cada pregunta se descartarán al guardar. ¿Cambiar el tipo de respuesta?",
      )
    ) {
      return;
    }
    onCambiar(clave, (s) => ({
      ...s,
      tipoRespuesta: tipo,
      // Al pasar a un tipo con opciones propias, cada pregunta empieza con tres vacías.
      items:
        usaOpcionesPropias(tipo) && !usaOpcionesPropias(s.tipoRespuesta)
          ? s.items.map((i) =>
              i.opciones.length > 0
                ? i
                : { ...i, opciones: nuevoItem("", tipo).opciones },
            )
          : s.items,
      opcionesComunes:
        usaOpcionesComunes(tipo) &&
        (s.opcionesComunes.length === 0 || tipo !== s.tipoRespuesta)
          ? opcionesPorDefecto(tipo)
          : s.opcionesComunes,
    }));
  }

  function agregarPregunta(ejemplo = false) {
    cambiar({
      items: [
        ...seccion.items,
        nuevoItem(nuevaClave(), seccion.tipoRespuesta, { ejemplo }),
      ],
    });
  }

  function eliminarSeccion() {
    const n = seccion.items.length;
    // Numeración separada: E1, E2… para los ejemplos y 1, 2… para las preguntas.
    const numeros: string[] = [];
    let nEjemplo = 0;
    let nPregunta = 0;
    for (const item of seccion.items) {
      numeros.push(item.ejemplo ? `E${++nEjemplo}` : String(++nPregunta));
    }
    if (
      n > 0 &&
      !window.confirm(`La sección «${seccion.titulo}» tiene ${n} preguntas. ¿Eliminarla?`)
    )
      return;
    onEliminar(clave);
  }

  const n = seccion.items.length;
  // Numeración separada: E1, E2… para los ejemplos y 1, 2… para las preguntas.
  const numeros: string[] = [];
  let nEjemplo = 0;
  let nPregunta = 0;
  for (const item of seccion.items) {
    numeros.push(item.ejemplo ? `E${++nEjemplo}` : String(++nPregunta));
  }

  return (
    <div className="flex flex-col gap-5" aria-label={`Sección ${numero}`} role="group">
      <Panel
        titulo={
          <span className="flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {numero}
            </span>
            Sección {numero}
          </span>
        }
        descripcion="Cómo se presenta y cómo se responde esta parte de la prueba."
        acciones={
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={esPrimera}
              onClick={() => onMover(clave, -1)}
              aria-label="Subir sección"
              title="Subir sección"
            >
              <ArrowUp />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={esUltima}
              onClick={() => onMover(clave, 1)}
              aria-label="Bajar sección"
              title="Bajar sección"
            >
              <ArrowDown />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="hover:bg-destructive/10 hover:text-destructive"
              onClick={eliminarSeccion}
              aria-label="Eliminar sección"
              title="Eliminar sección"
            >
              <Trash2 />
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="grid gap-5 md:grid-cols-[1.4fr_2fr_0.8fr]">
            <Campo etiqueta="Título">
              {(id) => (
                <Input
                  id={id}
                  value={seccion.titulo}
                  onChange={(e) => cambiar({ titulo: e.target.value })}
                  aria-invalid={seccion.titulo.trim() === "" || undefined}
                />
              )}
            </Campo>
            <Campo etiqueta="Tipo de respuesta">
              {(id) => (
                <Select
                  id={id}
                  value={seccion.tipoRespuesta}
                  onChange={(e) => cambiarTipo(e.target.value as TipoRespuesta)}
                >
                  {TIPOS_RESPUESTA.map((t) => (
                    <option key={t} value={t}>
                      {ETIQUETA_TIPO_RESPUESTA[t]}
                    </option>
                  ))}
                </Select>
              )}
            </Campo>
            <Campo etiqueta="Tiempo límite (min)" ayuda="Vacío = sin límite">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  min={1}
                  step="any"
                  value={
                    seccion.tiempoLimiteSeg
                      ? +(seccion.tiempoLimiteSeg / 60).toFixed(2)
                      : ""
                  }
                  onChange={(e) => {
                    const min = Number(e.target.value);
                    cambiar({
                      tiempoLimiteSeg:
                        e.target.value && min > 0 ? Math.round(min * 60) : null,
                    });
                  }}
                />
              )}
            </Campo>
          </div>

          <Campo
            etiqueta="Instrucciones de la sección"
            ayuda="Se muestran al evaluado antes de las preguntas."
          >
            {(id) => (
              <Textarea
                id={id}
                value={seccion.instrucciones}
                onChange={(e) => cambiar({ instrucciones: e.target.value })}
                className="min-h-12"
              />
            )}
          </Campo>

          {seccion.tipoRespuesta === "lista_palabras" && (
            <Campo
              etiqueta="Letra inicial"
              ayuda="Vacío = la dicta el examinador al aplicar. Las palabras que no empiecen con ella no cuentan."
              className="max-w-xs"
            >
              {(id) => (
                <Input
                  id={id}
                  value={seccion.letra ?? ""}
                  onChange={(e) => {
                    const letra = e.target.value.trim().toLowerCase().slice(-1);
                    cambiar({ letra: letra || null });
                  }}
                  maxLength={2}
                  placeholder="—"
                  className="w-20 text-center font-mono text-lg uppercase"
                />
              )}
            </Campo>
          )}

          {usaOpcionesComunes(seccion.tipoRespuesta) && (
            <OpcionesComunes
              seccion={seccion}
              onCambiar={(opcionesComunes) => cambiar({ opcionesComunes })}
            />
          )}
        </div>
      </Panel>

      <section className="overflow-hidden rounded-xl border bg-card shadow-card">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
          <h3 className="font-semibold">
            Preguntas{" "}
            <span className="font-normal text-muted-foreground tabular-nums">
              ({nPregunta}
              {nEjemplo > 0 &&
                ` + ${nEjemplo} ${nEjemplo === 1 ? "ejemplo" : "ejemplos"}`}
              )
            </span>
          </h3>
          {!cargaRapida && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setCargaRapida(true)}>
                <ClipboardPaste data-icon="inline-start" /> Carga rápida (pegar texto)
              </Button>
              <Button variant="outline" size="sm" onClick={() => agregarPregunta(true)}>
                <GraduationCap data-icon="inline-start" /> Agregar ejemplo
              </Button>
              <Button size="sm" onClick={() => agregarPregunta()}>
                <Plus data-icon="inline-start" /> Agregar pregunta
              </Button>
            </div>
          )}
        </header>

        {cargaRapida && (
          <div className="border-b p-5">
            <CargaRapida
              seccion={seccion}
              escalas={escalas}
              onAgregar={(nuevos) =>
                onCambiar(clave, (s) => ({ ...s, items: [...s.items, ...nuevos] }))
              }
              onCerrar={() => setCargaRapida(false)}
            />
          </div>
        )}

        {n === 0 ? (
          !cargaRapida && (
            <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
              <p className="font-medium">Esta sección todavía no tiene preguntas</p>
              <p className="max-w-md text-sm text-muted-foreground">
                Agrégalas una por una o pega el texto de la prueba en papel con la carga
                rápida.
              </p>
            </div>
          )
        ) : (
          <ol className="divide-y">
            {seccion.items.map((item, i) => (
              <ItemEditor
                key={item.clave}
                item={item}
                numero={numeros[i]}
                esPrimero={i === 0}
                esUltimo={i === n - 1}
                tipo={seccion.tipoRespuesta}
                opcionesComunes={seccion.opcionesComunes}
                escalas={escalas}
                onCambiar={cambiarItem}
                onMover={moverItem}
                onEliminar={eliminarItem}
              />
            ))}
          </ol>
        )}

        {n > 0 && !cargaRapida && (
          <button
            type="button"
            onClick={() => agregarPregunta()}
            className="flex w-full items-center gap-2 border-t px-5 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-umss-blue-50 hover:text-primary"
          >
            <Plus className="size-4" /> Agregar otra pregunta
          </button>
        )}
      </section>
    </div>
  );
});

function OpcionesComunes({
  seccion,
  onCambiar,
}: {
  seccion: SeccionInput;
  onCambiar: (opciones: SeccionInput["opcionesComunes"]) => void;
}) {
  const opciones = seccion.opcionesComunes;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-umss-blue-100 bg-umss-blue-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">
            Opciones de respuesta (iguales para toda la sección)
          </p>
          <p className="text-xs text-muted-foreground">
            El valor es lo que suma a la escala de la pregunta.
          </p>
        </div>
        <Select
          value=""
          onChange={(e) => {
            const plantilla = PLANTILLAS_OPCIONES[Number(e.target.value)];
            if (plantilla) onCambiar(plantilla.opciones);
          }}
          className="h-8 w-auto"
          aria-label="Usar una plantilla de opciones"
        >
          <option value="">Usar plantilla…</option>
          {PLANTILLAS_OPCIONES.map((p, i) => (
            <option key={p.nombre} value={i}>
              {p.nombre}
            </option>
          ))}
        </Select>
      </div>
      {opciones.map((o, k) => (
        <div key={k} className="flex items-center gap-2">
          <Input
            value={o.texto}
            onChange={(e) =>
              onCambiar(
                opciones.map((x, i) => (i === k ? { ...x, texto: e.target.value } : x)),
              )
            }
            className="h-8 flex-1"
            aria-label={`Texto de la opción ${k + 1}`}
            aria-invalid={o.texto.trim() === "" || undefined}
          />
          <span className="text-xs text-muted-foreground">valor</span>
          <Input
            type="number"
            value={o.valor}
            onChange={(e) =>
              onCambiar(
                opciones.map((x, i) =>
                  i === k ? { ...x, valor: enteroONull(e.target.value) ?? 0 } : x,
                ),
              )
            }
            className="h-8 w-16 text-center font-mono"
            aria-label={`Valor de la opción ${k + 1}`}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={opciones.length <= 2}
            onClick={() => onCambiar(opciones.filter((_, i) => i !== k))}
            aria-label="Quitar opción"
          >
            <X />
          </Button>
        </div>
      ))}
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        onClick={() => onCambiar([...opciones, { texto: "", valor: 0 }])}
      >
        <Plus data-icon="inline-start" /> Opción
      </Button>
    </div>
  );
}

export function mover<T extends { clave: string }>(
  lista: T[],
  clave: string,
  delta: -1 | 1,
): T[] {
  const i = lista.findIndex((x) => x.clave === clave);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= lista.length) return lista;
  const copia = [...lista];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return copia;
}
