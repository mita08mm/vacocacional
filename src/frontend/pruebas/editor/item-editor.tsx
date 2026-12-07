"use client";

import { memo } from "react";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  Check,
  GraduationCap,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Textarea } from "@/frontend/components/ui/textarea";
import {
  usaOpcionesComunes,
  usaOpcionesPropias,
  type EscalaInput,
  type ItemInput,
  type OpcionComunInput,
  type OpcionInput,
  type TipoRespuesta,
} from "@/shared/pruebas/esquema";
import { nuevaOpcion } from "@/shared/pruebas/plantillas";
import { cn } from "@/shared/utils/cn";

import { enteroONull, Select } from "./campos";
import { ImagenCampo, imagenPegada, useSubirImagen } from "./imagen-campo";

type Props = {
  item: ItemInput;
  /** «3» para preguntas, «E1» para ejemplos. */
  numero: string;
  esPrimero: boolean;
  esUltimo: boolean;
  tipo: TipoRespuesta;
  opcionesComunes: OpcionComunInput[];
  escalas: EscalaInput[];
  onCambiar: (clave: string, fn: (item: ItemInput) => ItemInput) => void;
  onMover: (clave: string, delta: -1 | 1) => void;
  onEliminar: (clave: string) => void;
};

const letra = (k: number) => String.fromCharCode(97 + k);

export const ItemEditor = memo(function ItemEditor({
  item,
  numero,
  esPrimero,
  esUltimo,
  tipo,
  opcionesComunes,
  escalas,
  onCambiar,
  onMover,
  onEliminar,
}: Props) {
  const cambiar = (patch: Partial<ItemInput>) =>
    onCambiar(item.clave, (i) => ({ ...i, ...patch }));
  const cambiarOpcion = (k: number, patch: Partial<OpcionInput>) =>
    onCambiar(item.clave, (i) => ({
      ...i,
      opciones: i.opciones.map((o, idx) => (idx === k ? { ...o, ...patch } : o)),
    }));
  const marcarCorrecta = (k: number) =>
    onCambiar(item.clave, (i) => ({
      ...i,
      opciones: i.opciones.map((o, idx) => ({
        ...o,
        // Opción única: una sola correcta (un segundo clic la desmarca).
        // Selección múltiple: cada opción se marca por separado.
        esCorrecta:
          idx === k
            ? !o.esCorrecta
            : tipo === "seleccion_multiple"
              ? o.esCorrecta
              : false,
      })),
    }));

  const imagenEnunciado = useSubirImagen((id) => cambiar({ imagen: id }));
  const comunes = usaOpcionesComunes(tipo);
  const propias = usaOpcionesPropias(tipo);
  const multiple = tipo === "seleccion_multiple";
  const sinTexto = item.enunciado.trim() === "" && !item.imagen;

  return (
    <li
      className={cn(
        "group/item flex gap-3 px-4 py-3 transition-colors focus-within:bg-umss-blue-50/40 hover:bg-muted/40 sm:px-5",
        item.ejemplo && "bg-warning-soft/40 hover:bg-warning-soft/60",
      )}
      data-ejemplo={item.ejemplo || undefined}
    >
      <span
        className={cn(
          "w-7 shrink-0 pt-2 text-right text-sm text-muted-foreground tabular-nums",
          item.ejemplo && "font-medium text-warning",
        )}
      >
        {numero}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-col gap-2 md:flex-row md:items-start">
          <Textarea
            value={item.enunciado}
            onChange={(e) => cambiar({ enunciado: e.target.value })}
            onPaste={(e) => {
              const archivo = imagenPegada(e);
              if (!archivo) return;
              e.preventDefault();
              void imagenEnunciado.subir(archivo);
            }}
            placeholder={item.ejemplo ? "Escribe el ejemplo" : "Escribe la pregunta"}
            aria-label={`Enunciado de ${item.ejemplo ? "el ejemplo" : "la pregunta"} ${numero}`}
            aria-invalid={sinTexto || undefined}
            className="min-h-9 flex-1 resize-none border-transparent bg-transparent py-1.5 shadow-none hover:border-border focus-visible:bg-card"
            rows={1}
          />

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {comunes && (
              <Select
                value={item.opcionCorrecta ?? ""}
                onChange={(e) =>
                  cambiar({
                    opcionCorrecta: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className={cn(
                  "h-8 w-36 text-sm md:text-sm",
                  item.opcionCorrecta !== null && "border-success/40 bg-success-soft/60",
                )}
                aria-label="Respuesta correcta"
                title="Respuesta correcta (vacío = la pregunta suma el valor de la opción)"
              >
                <option value="">Sin clave</option>
                {opcionesComunes.map((o, k) => (
                  <option key={k} value={k}>
                    ✓ {o.texto || `Opción ${k + 1}`}
                  </option>
                ))}
              </Select>
            )}
            {tipo !== "texto_abierto" && (
              <Select
                value={item.escalaClave ?? ""}
                onChange={(e) => cambiar({ escalaClave: e.target.value || null })}
                className="h-8 w-44 text-sm md:text-sm"
                aria-label={tipo === "opcion_unica" ? "Escala si acierta" : "Escala"}
                title={
                  tipo === "opcion_unica"
                    ? "Escala que suma si acierta"
                    : "Escala que suma"
                }
              >
                <option value="">Sin escala</option>
                {escalas.map((e) => (
                  <option key={e.clave} value={e.clave}>
                    {e.codigo} · {e.nombre}
                  </option>
                ))}
              </Select>
            )}
            {comunes && item.opcionCorrecta === null && (
              <Interruptor
                activo={item.inverso}
                onClick={() => cambiar({ inverso: !item.inverso })}
                title="Puntúa al revés (el valor de las opciones se invierte)"
                icono={<ArrowDownUp />}
              >
                Inversa
              </Interruptor>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ImagenCampo
            id={item.imagen}
            etiqueta="Imagen del enunciado"
            onCambiar={(imagen) => cambiar({ imagen })}
          />
          <Interruptor
            activo={item.ejemplo}
            onClick={() => cambiar({ ejemplo: !item.ejemplo })}
            title="Ejemplo de práctica: se muestra antes de las preguntas, con su respuesta, y no puntúa"
            icono={<GraduationCap />}
          >
            Ejemplo
          </Interruptor>
        </div>

        {item.ejemplo && (
          <Textarea
            value={item.explicacion}
            onChange={(e) => cambiar({ explicacion: e.target.value })}
            placeholder="Explicación que verá el evaluado después de responder (opcional)"
            aria-label={`Explicación del ejemplo ${numero}`}
            className="min-h-9 text-sm md:text-sm"
            rows={1}
          />
        )}

        {propias && (
          <div className="flex flex-col gap-1.5 pl-1">
            {multiple && (
              <p className="text-xs text-muted-foreground">
                Marca todas las opciones correctas.
              </p>
            )}
            {item.opciones.map((o, k) => (
              <FilaOpcion
                key={k}
                opcion={o}
                k={k}
                multiple={multiple}
                escalas={tipo === "opcion_unica" ? escalas : []}
                mostrarEscala={!item.escalaClave || o.escalaClave !== null}
                onMarcar={() => marcarCorrecta(k)}
                onCambiar={(patch) => cambiarOpcion(k, patch)}
                onQuitar={() =>
                  onCambiar(item.clave, (i) => ({
                    ...i,
                    opciones: i.opciones.filter((_, idx) => idx !== k),
                  }))
                }
              />
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="w-fit"
              onClick={() =>
                onCambiar(item.clave, (i) => ({
                  ...i,
                  opciones: [...i.opciones, nuevaOpcion()],
                }))
              }
            >
              <Plus data-icon="inline-start" /> Opción
            </Button>
          </div>
        )}
      </div>

      <div className="flex shrink-0 gap-0.5 opacity-40 transition-opacity group-focus-within/item:opacity-100 group-hover/item:opacity-100 max-md:flex-col">
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={esPrimero}
          onClick={() => onMover(item.clave, -1)}
          aria-label="Subir pregunta"
          title="Subir"
        >
          <ArrowUp />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={esUltimo}
          onClick={() => onMover(item.clave, 1)}
          aria-label="Bajar pregunta"
          title="Bajar"
        >
          <ArrowDown />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onEliminar(item.clave)}
          aria-label="Eliminar pregunta"
          title="Eliminar"
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  );
});

function FilaOpcion({
  opcion: o,
  k,
  multiple,
  escalas,
  mostrarEscala,
  onMarcar,
  onCambiar,
  onQuitar,
}: {
  opcion: OpcionInput;
  k: number;
  multiple: boolean;
  escalas: EscalaInput[];
  mostrarEscala: boolean;
  onMarcar: () => void;
  onCambiar: (patch: Partial<OpcionInput>) => void;
  onQuitar: () => void;
}) {
  const imagen = useSubirImagen((id) => onCambiar({ imagen: id }));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onMarcar}
        title={
          o.esCorrecta ? "Respuesta correcta (clic para quitar)" : "Marcar como correcta"
        }
        aria-pressed={o.esCorrecta}
        aria-label={`Opción ${letra(k)}: marcar como correcta`}
        className={cn(
          "flex size-8 shrink-0 items-center justify-center border font-mono text-xs font-medium transition-colors",
          multiple ? "rounded-md" : "rounded-full",
          o.esCorrecta
            ? "border-success bg-success text-white"
            : "bg-card text-muted-foreground hover:border-success hover:text-success",
        )}
      >
        {o.esCorrecta ? <Check className="size-4" /> : letra(k)}
      </button>
      <Input
        value={o.texto}
        onChange={(e) => onCambiar({ texto: e.target.value })}
        onPaste={(e) => {
          const archivo = imagenPegada(e);
          if (!archivo) return;
          e.preventDefault();
          void imagen.subir(archivo);
        }}
        placeholder={o.imagen ? "Texto (opcional)" : `Opción ${letra(k)}`}
        aria-label={`Texto de la opción ${letra(k)}`}
        aria-invalid={(o.texto.trim() === "" && !o.imagen) || undefined}
        className={cn(
          "h-8 min-w-32 flex-1",
          o.esCorrecta && "border-success/40 bg-success-soft/50",
        )}
      />
      <ImagenCampo
        id={o.imagen}
        etiqueta={`Imagen de la opción ${letra(k)}`}
        onCambiar={(id) => onCambiar({ imagen: id })}
        tamano="sm"
      />
      {/* Escala por opción: solo para elección forzada (la pregunta no suma por acierto). */}
      {escalas.length > 0 && mostrarEscala && (
        <Select
          value={o.escalaClave ?? ""}
          onChange={(e) => onCambiar({ escalaClave: e.target.value || null })}
          className="h-8 w-auto text-sm md:text-sm"
          title="Escala a la que suma esta opción (elección forzada)"
          aria-label="Escala de la opción"
        >
          <option value="">Sin escala</option>
          {escalas.map((e) => (
            <option key={e.clave} value={e.clave}>
              Suma a {e.codigo}
            </option>
          ))}
        </Select>
      )}
      {o.escalaClave && escalas.length > 0 && (
        <Input
          type="number"
          value={o.valor}
          onChange={(e) => onCambiar({ valor: enteroONull(e.target.value) ?? 0 })}
          className="h-8 w-16 text-center font-mono"
          aria-label="Puntos que suma"
          title="Puntos que suma"
        />
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onQuitar}
        aria-label="Quitar opción"
      >
        <X />
      </Button>
    </div>
  );
}

function Interruptor({
  activo,
  onClick,
  title,
  icono,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  title: string;
  icono: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      title={title}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors [&_svg]:size-3.5",
        activo
          ? "border-warning/30 bg-warning-soft text-warning"
          : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
      )}
    >
      {icono}
      {children}
    </button>
  );
}
