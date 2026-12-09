"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Clock,
  Eye,
  GraduationCap,
  Info,
  Layers,
  ListChecks,
  RotateCcw,
  TimerOff,
  X,
} from "lucide-react";

import { Button, buttonVariants } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Textarea } from "@/frontend/components/ui/textarea";
import {
  LETRA,
  usaOpcionesComunes,
  type ItemInput,
  type PruebaInput,
  type SeccionInput,
} from "@/shared/pruebas/esquema";
import {
  calcularPuntajes,
  estaRespondida,
  formulaPuntaje,
  revisarPalabras,
  type EstadoPalabra,
  type Respuesta,
  type Respuestas,
} from "@/shared/pruebas/puntaje";
import { cn } from "@/shared/utils/cn";

import { ImagenPrueba } from "./imagen-prueba";

type Paso = { tipo: "inicio" } | { tipo: "seccion"; indice: number } | { tipo: "fin" };
type Responder = (clave: string, valor: Respuesta) => void;

/**
 * La prueba tal como la verá el evaluado. Las respuestas no se guardan;
 * al final se muestran los puntajes para que el evaluador verifique la clave.
 */
export function VistaPrevia({ id, prueba }: { id: string; prueba: PruebaInput }) {
  const [paso, setPaso] = useState<Paso>({ tipo: "inicio" });
  const [respuestas, setRespuestas] = useState<Respuestas>({});
  // Secciones cuya práctica ya terminó: al volver a ellas no se repite.
  const [iniciadas, setIniciadas] = useState<Set<string>>(new Set());
  // Letra dictada por el examinador en las listas de palabras sin letra fija.
  const [letras, setLetras] = useState<Record<string, string>>({});

  const responder: Responder = (clave, valor) =>
    setRespuestas((r) => ({ ...r, [clave]: valor }));
  const irA = (p: Paso) => {
    setPaso(p);
    window.scrollTo({ top: 0 });
  };
  const siguiente = (indice: number) =>
    irA(
      indice + 1 < prueba.secciones.length
        ? { tipo: "seccion", indice: indice + 1 }
        : { tipo: "fin" },
    );

  const totalPreguntas = prueba.secciones.reduce(
    (n, s) => n + s.items.filter((i) => !i.ejemplo).length,
    0,
  );
  const tiempoTotal = prueba.secciones.reduce((n, s) => n + (s.tiempoLimiteSeg ?? 0), 0);

  return (
    <main className="flex flex-1 flex-col gap-5">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-umss-blue-100 bg-umss-blue-50 px-3.5 py-2 text-sm text-primary">
        <span className="flex items-center gap-2">
          <Eye className="size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">Vista previa.</span> Las respuestas no se
            guardan.
          </span>
        </span>
        <Link
          href={`/pruebas/${id}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-umss-blue-100"
        >
          <X className="size-4" /> Salir
        </Link>
      </div>

      {paso.tipo === "inicio" && (
        <section className="flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-2">
            {prueba.sigla && (
              <span className="font-mono text-xs font-semibold tracking-wider text-primary">
                {prueba.sigla}
              </span>
            )}
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {prueba.nombre}
            </h1>
          </div>
          <p className="text-base leading-relaxed whitespace-pre-line text-muted-foreground">
            {prueba.instrucciones ||
              "Lee con atención cada pregunta y responde con sinceridad."}
          </p>
          <ul className="grid grid-cols-3 gap-2 text-center">
            <Indicador
              icono={<Layers />}
              valor={prueba.secciones.length}
              etiqueta={prueba.secciones.length === 1 ? "sección" : "secciones"}
            />
            <Indicador
              icono={<ListChecks />}
              valor={totalPreguntas}
              etiqueta="preguntas"
            />
            <Indicador
              icono={<Clock />}
              valor={tiempoTotal ? Math.ceil(tiempoTotal / 60) : "—"}
              etiqueta={tiempoTotal ? "min con límite" : "sin límite"}
            />
          </ul>
          <Button
            size="lg"
            className="w-full sm:w-fit"
            disabled={prueba.secciones.length === 0}
            onClick={() => irA({ tipo: "seccion", indice: 0 })}
          >
            Comenzar
            <ArrowRight data-icon="inline-end" />
          </Button>
        </section>
      )}

      {paso.tipo === "seccion" && (
        <PasoSeccion
          key={paso.indice}
          seccion={prueba.secciones[paso.indice]}
          numero={paso.indice + 1}
          total={prueba.secciones.length}
          respuestas={respuestas}
          onResponder={responder}
          iniciada={iniciadas.has(prueba.secciones[paso.indice].clave)}
          letra={letras[prueba.secciones[paso.indice].clave] ?? ""}
          onIniciar={(letra) => {
            const clave = prueba.secciones[paso.indice].clave;
            setIniciadas((s) => new Set(s).add(clave));
            setLetras((l) => ({ ...l, [clave]: letra }));
            window.scrollTo({ top: 0 });
          }}
          onAnterior={
            paso.indice > 0
              ? () => irA({ tipo: "seccion", indice: paso.indice - 1 })
              : undefined
          }
          onSiguiente={() => siguiente(paso.indice)}
          esUltima={paso.indice === prueba.secciones.length - 1}
        />
      )}

      {paso.tipo === "fin" && (
        <Resultado
          prueba={prueba}
          respuestas={respuestas}
          letras={letras}
          onReiniciar={() => {
            setRespuestas({});
            setIniciadas(new Set());
            setLetras({});
            irA({ tipo: "inicio" });
          }}
        />
      )}
    </main>
  );
}

function Indicador({
  icono,
  valor,
  etiqueta,
}: {
  icono: React.ReactNode;
  valor: React.ReactNode;
  etiqueta: string;
}) {
  return (
    <li className="flex flex-col items-center gap-1 rounded-xl bg-muted/60 px-2 py-3">
      <span className="text-primary [&_svg]:size-4" aria-hidden>
        {icono}
      </span>
      <span className="text-lg font-semibold tabular-nums">{valor}</span>
      <span className="text-xs text-muted-foreground">{etiqueta}</span>
    </li>
  );
}

function PasoSeccion(props: {
  seccion: SeccionInput;
  numero: number;
  total: number;
  respuestas: Respuestas;
  onResponder: Responder;
  iniciada: boolean;
  letra: string;
  onIniciar: (letra: string) => void;
  onAnterior?: () => void;
  onSiguiente: () => void;
  esUltima: boolean;
}) {
  const { seccion } = props;
  const ejemplos = seccion.items.filter((i) => i.ejemplo);
  const pideLetra = seccion.tipoRespuesta === "lista_palabras" && !seccion.letra;
  const conPreparacion = ejemplos.length > 0 || pideLetra;
  const enPractica = conPreparacion && !props.iniciada;

  return (
    <section className="flex flex-col gap-4">
      {enPractica ? (
        <>
          <Practica
            seccion={seccion}
            numero={props.numero}
            total={props.total}
            ejemplos={ejemplos}
            pideLetra={pideLetra}
            letraInicial={props.letra}
            onIniciar={props.onIniciar}
          />
          {props.onAnterior && (
            <BarraInferior>
              <Button variant="outline" size="lg" onClick={props.onAnterior}>
                <ArrowLeft data-icon="inline-start" />
                Sección anterior
              </Button>
            </BarraInferior>
          )}
        </>
      ) : (
        <Preguntas {...props} letra={seccion.letra ?? props.letra} />
      )}
    </section>
  );
}

function BarraInferior({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-2 flex items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur">
      {children}
    </div>
  );
}

/** Cuántas preguntas se muestran juntas: pocas si son con imágenes, una si es lista de palabras. */
function tamanoBloque(seccion: SeccionInput) {
  if (seccion.tipoRespuesta === "lista_palabras") return 1;
  const conImagen = seccion.items.some(
    (i) => i.imagen || i.opciones.some((o) => o.imagen),
  );
  if (conImagen) return 2;
  if (seccion.tipoRespuesta === "texto_abierto") return 3;
  return 5;
}

const RESPUESTA_UNICA = new Set(["opcion_unica", "si_no", "likert"]);

function fueraDeVista(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.top < 140 || r.bottom > window.innerHeight - 90;
}

function sinMovimiento() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function EncabezadoSeccion({
  seccion,
  numero,
  total,
  children,
  extra,
}: {
  seccion: SeccionInput;
  numero: number;
  total: number;
  children?: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-10 -mx-4 border-b bg-background/95 px-4 pt-3 pb-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-primary">
            Sección {numero} de {total}
          </p>
          <h2 className="truncate text-lg font-semibold">{seccion.titulo}</h2>
        </div>
        {extra}
      </div>
      {children}
    </div>
  );
}

function Instrucciones({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <p className="flex gap-2.5 rounded-xl border border-umss-blue-100 bg-umss-blue-50/60 px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-foreground">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      {texto}
    </p>
  );
}

/** Antes del cronómetro: instrucciones, ejemplos con su respuesta y, si hace falta, la letra. */
function Practica({
  seccion,
  numero,
  total,
  ejemplos,
  pideLetra,
  letraInicial,
  onIniciar,
}: {
  seccion: SeccionInput;
  numero: number;
  total: number;
  ejemplos: ItemInput[];
  pideLetra: boolean;
  letraInicial: string;
  onIniciar: (letra: string) => void;
}) {
  const [respuestas, setRespuestas] = useState<Respuestas>({});
  const [comprobados, setComprobados] = useState<Set<string>>(new Set());
  const [letra, setLetra] = useState(letraInicial);
  const letraValida = letra === "" || LETRA.test(letra);

  return (
    <>
      <EncabezadoSeccion
        seccion={seccion}
        numero={numero}
        total={total}
        extra={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1.5 text-sm font-semibold text-warning">
            <GraduationCap className="size-4" aria-hidden /> Práctica
          </span>
        }
      />
      <Instrucciones texto={seccion.instrucciones} />

      {ejemplos.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">
            Resuelve {ejemplos.length === 1 ? "el ejemplo" : "los ejemplos"} y comprueba
            la respuesta. No cuentan para el resultado.
          </p>
          <ol className="flex flex-col gap-3">
            {ejemplos.map((item, i) => {
              const comprobado = comprobados.has(item.clave);
              return (
                <Pregunta
                  key={item.clave}
                  item={item}
                  seccion={seccion}
                  etiqueta={`E${i + 1}`}
                  respuesta={respuestas[item.clave]}
                  onResponder={(clave, valor) =>
                    setRespuestas((r) => ({ ...r, [clave]: valor }))
                  }
                  bloqueada={comprobado}
                  retroalimentacion={comprobado}
                  letra={seccion.letra ?? letra}
                  pie={
                    !comprobado && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-fit"
                        disabled={!estaRespondida(respuestas[item.clave])}
                        onClick={() => setComprobados((s) => new Set(s).add(item.clave))}
                      >
                        <Check data-icon="inline-start" /> Comprobar
                      </Button>
                    )
                  }
                />
              );
            })}
          </ol>
        </>
      )}

      {pideLetra && (
        <div className="flex flex-col gap-2 rounded-2xl border bg-card p-4 shadow-card sm:p-5">
          <label htmlFor="letra-dictada" className="font-medium">
            Letra que dicta el examinador
          </label>
          <p className="text-sm text-muted-foreground">
            Al aplicar, el examinador la anuncia al empezar. Vacío = no se filtra por
            letra.
          </p>
          <Input
            id="letra-dictada"
            value={letra}
            onChange={(e) => setLetra(e.target.value.trim().toLowerCase().slice(-1))}
            maxLength={2}
            aria-invalid={!letraValida || undefined}
            className="h-12 w-20 text-center font-mono text-2xl uppercase"
          />
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-umss-blue-100 bg-umss-blue-50/60 p-4 sm:flex-row sm:items-center sm:p-5">
        <p className="flex-1 text-sm">
          {seccion.tiempoLimiteSeg
            ? `Al comenzar, tendrás ${formatearMinutos(seccion.tiempoLimiteSeg)} para responder.`
            : "Al comenzar, responde a tu ritmo."}{" "}
          Espera la señal del examinador.
        </p>
        <Button size="lg" disabled={!letraValida} onClick={() => onIniciar(letra)}>
          Comenzar la sección
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
    </>
  );
}

function Preguntas(props: {
  seccion: SeccionInput;
  numero: number;
  total: number;
  respuestas: Respuestas;
  onResponder: Responder;
  letra: string;
  onAnterior?: () => void;
  onSiguiente: () => void;
  esUltima: boolean;
}) {
  const { seccion, respuestas, onResponder } = props;
  const restante = useCuentaRegresiva(seccion.tiempoLimiteSeg);
  const agotado = restante === 0;
  const items = seccion.items.filter((i) => !i.ejemplo);
  const respondidas = items.filter((i) => estaRespondida(respuestas[i.clave])).length;
  const total = items.length;

  const porBloque = tamanoBloque(seccion);
  const bloques = Math.max(1, Math.ceil(total / porBloque));
  const [bloque, setBloque] = useState(0);
  const desde = bloque * porBloque;
  const visibles = items.slice(desde, desde + porBloque);
  const actual = agotado
    ? undefined
    : visibles.find((i) => !estaRespondida(respuestas[i.clave]));
  const completo = (b: number) =>
    items
      .slice(b * porBloque, (b + 1) * porBloque)
      .every((i) => estaRespondida(respuestas[i.clave]));

  const irABloque = (b: number) => {
    setBloque(b);
    window.scrollTo({ top: 0, behavior: sinMovimiento() ? "auto" : "smooth" });
  };
  const ultimoBloque = bloque === bloques - 1;
  const anterior = bloque > 0 ? () => irABloque(bloque - 1) : props.onAnterior;
  const continuar = ultimoBloque ? props.onSiguiente : () => irABloque(bloque + 1);

  // Al responder, la atención pasa sola a la siguiente pregunta sin responder del bloque;
  // si ya no quedan, al botón para continuar.
  const responder: Responder = (clave, valor) => {
    onResponder(clave, valor);
    if (!RESPUESTA_UNICA.has(seccion.tipoRespuesta)) return;
    const i = visibles.findIndex((it) => it.clave === clave);
    const siguiente = [...visibles.slice(i + 1), ...visibles.slice(0, i)].find(
      (it) => !estaRespondida(respuestas[it.clave]),
    );
    requestAnimationFrame(() => {
      const destino = siguiente
        ? document.getElementById(`pregunta-${siguiente.clave}`)
        : null;
      if (destino && fueraDeVista(destino)) {
        destino.scrollIntoView({
          block: "center",
          behavior: sinMovimiento() ? "auto" : "smooth",
        });
      } else if (!siguiente) {
        document.getElementById("continuar")?.focus({ preventScroll: true });
      }
    });
  };

  // Atajos: 1–9 o la inicial de la opción (S/N) responden la pregunta actual; Enter continúa.
  useEffect(() => {
    const teclado = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const objetivo = e.target as HTMLElement;
      const escribiendo =
        objetivo.tagName === "TEXTAREA" ||
        (objetivo.tagName === "INPUT" &&
          !["radio", "checkbox"].includes((objetivo as HTMLInputElement).type));
      if (escribiendo) return;
      if (e.key === "Enter" && !actual && objetivo.tagName !== "BUTTON") {
        e.preventDefault();
        continuar();
        return;
      }
      if (!actual || !RESPUESTA_UNICA.has(seccion.tipoRespuesta)) return;
      const opciones = usaOpcionesComunes(seccion.tipoRespuesta)
        ? seccion.opcionesComunes.map((o) => o.texto)
        : actual.opciones.map((o) => o.texto);
      let k = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
      if (k < 0 && seccion.tipoRespuesta === "si_no") {
        const letra = e.key.toLowerCase();
        k = opciones.findIndex((t) => t.trim().toLowerCase().startsWith(letra));
      }
      if (k >= 0 && k < opciones.length) {
        e.preventDefault();
        responder(actual.clave, k);
      }
    };
    window.addEventListener("keydown", teclado);
    return () => window.removeEventListener("keydown", teclado);
  });

  return (
    <>
      <EncabezadoSeccion
        seccion={seccion}
        numero={props.numero}
        total={props.total}
        extra={
          restante !== null && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums transition-colors",
                restante <= 30
                  ? "animate-pulse bg-destructive text-white motion-reduce:animate-none"
                  : "bg-umss-blue-50 text-primary",
              )}
              aria-live="polite"
              aria-label={`Tiempo restante ${formatear(restante)}`}
            >
              <Clock className="size-4" aria-hidden />
              {formatear(restante)}
            </span>
          )
        }
      >
        <div className="mt-3 flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Preguntas respondidas"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={respondidas}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${total ? (respondidas / total) * 100 : 0}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            {respondidas}/{total}
          </span>
        </div>
      </EncabezadoSeccion>

      {bloque === 0 && <Instrucciones texto={seccion.instrucciones} />}
      {agotado && (
        <p
          role="alert"
          className="flex gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <TimerOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          Se terminó el tiempo de esta sección. Las respuestas quedaron bloqueadas.
        </p>
      )}

      {bloques > 1 && (
        <p className="text-xs font-medium text-muted-foreground">
          {visibles.length === 1
            ? `Pregunta ${desde + 1} de ${total}`
            : `Preguntas ${desde + 1}–${desde + visibles.length} de ${total}`}
        </p>
      )}

      <ol
        key={bloque}
        className="flex animate-in flex-col divide-y overflow-hidden rounded-2xl border bg-card shadow-card duration-300 fade-in slide-in-from-right-3 motion-reduce:animate-none"
      >
        {visibles.map((item, i) => (
          <Pregunta
            key={item.clave}
            item={item}
            seccion={seccion}
            etiqueta={String(desde + i + 1)}
            respuesta={respuestas[item.clave]}
            onResponder={responder}
            bloqueada={agotado}
            letra={props.letra}
            variante="fila"
            actual={actual?.clave === item.clave && visibles.length > 1}
          />
        ))}
      </ol>

      {RESPUESTA_UNICA.has(seccion.tipoRespuesta) && !agotado && (
        <p className="hidden text-center text-xs text-muted-foreground sm:block">
          Atajos: <Tecla>1</Tecla>–<Tecla>{Math.min(9, maxOpciones(seccion))}</Tecla>
          {seccion.tipoRespuesta === "si_no" && (
            <>
              {" "}o <Tecla>S</Tecla>/<Tecla>N</Tecla>
            </>
          )}{" "}
          para responder · <Tecla>Enter</Tecla> para continuar
        </p>
      )}

      <BarraInferior>
        {anterior && (
          <Button
            variant="outline"
            size="lg"
            onClick={anterior}
            aria-label={bloque > 0 ? "Preguntas anteriores" : "Sección anterior"}
          >
            <ArrowLeft data-icon="inline-start" />
            <span className="max-sm:sr-only">Anterior</span>
          </Button>
        )}
        {bloques > 1 && (
          <ol
            aria-label="Bloques de preguntas"
            className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1.5"
          >
            {Array.from({ length: bloques }, (_, b) => (
              <li key={b}>
                <button
                  type="button"
                  onClick={() => irABloque(b)}
                  aria-label={`Bloque ${b + 1}${completo(b) ? ", completo" : ""}`}
                  aria-current={b === bloque ? "step" : undefined}
                  className={cn(
                    "block h-2 rounded-full transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    b === bloque
                      ? "w-6 bg-primary"
                      : completo(b)
                        ? "w-2 bg-primary/50 hover:bg-primary/70"
                        : "w-2 bg-border hover:bg-umss-blue-200",
                  )}
                />
              </li>
            ))}
          </ol>
        )}
        <Button
          id="continuar"
          size="lg"
          className={cn(
            "ml-auto transition-shadow",
            bloques <= 1 && "flex-1 sm:flex-none",
            !actual && "ring-4 ring-umss-blue-100",
          )}
          onClick={continuar}
        >
          {!ultimoBloque ? "Continuar" : props.esUltima ? "Terminar" : "Siguiente sección"}
          {!(ultimoBloque && props.esUltima) && <ArrowRight data-icon="inline-end" />}
        </Button>
      </BarraInferior>
    </>
  );
}

function maxOpciones(seccion: SeccionInput) {
  return usaOpcionesComunes(seccion.tipoRespuesta)
    ? seccion.opcionesComunes.length
    : Math.max(0, ...seccion.items.map((i) => i.opciones.length));
}

function Tecla({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border bg-card px-1 py-px font-sans text-[11px] font-medium text-foreground">
      {children}
    </kbd>
  );
}

function Pregunta({
  item,
  seccion,
  etiqueta,
  respuesta,
  onResponder,
  bloqueada,
  retroalimentacion = false,
  letra,
  pie,
  variante = "tarjeta",
  actual = false,
}: {
  item: ItemInput;
  seccion: SeccionInput;
  etiqueta: string;
  respuesta: Respuesta | undefined;
  onResponder: Responder;
  bloqueada: boolean;
  /** Muestra si la respuesta es correcta y la explicación (ejemplos). */
  retroalimentacion?: boolean;
  letra: string;
  pie?: React.ReactNode;
  /** tarjeta: ejemplos de práctica; fila: pregunta dentro del bloque. */
  variante?: "tarjeta" | "fila";
  /** La siguiente pregunta por responder del bloque. */
  actual?: boolean;
}) {
  const tipo = seccion.tipoRespuesta;
  const respondida = estaRespondida(respuesta);
  const comunes = usaOpcionesComunes(tipo);
  const opciones = comunes
    ? seccion.opcionesComunes.map((o) => ({
        texto: o.texto,
        imagen: null,
        esCorrecta: false,
      }))
    : item.opciones;
  const esCorrecta = (k: number) =>
    comunes ? item.opcionCorrecta === k : Boolean(opciones[k]?.esCorrecta);
  const tieneClave = comunes
    ? item.opcionCorrecta !== null
    : opciones.some((o) => o.esCorrecta);
  const conImagenes = opciones.some((o) => o.imagen);

  let veredicto: boolean | null = null;
  if (retroalimentacion && tieneClave) {
    if (tipo === "seleccion_multiple") {
      const marcadas = new Set<number>(
        Array.isArray(respuesta) ? (respuesta as number[]) : [],
      );
      veredicto = opciones.every((o, k) => o.esCorrecta === marcadas.has(k));
    } else if (typeof respuesta === "number") {
      veredicto = esCorrecta(respuesta);
    }
  }

  const fila = variante === "fila";
  // Sí/No en fila: la pregunta a la izquierda y las dos respuestas a la derecha.
  const enLinea = fila && tipo === "si_no" && !conImagenes && !item.imagen;
  const insignia = (
    <span
      className={cn(
        "flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-semibold transition-colors duration-200",
        item.ejemplo
          ? "bg-warning-soft text-warning"
          : respondida
            ? "bg-primary text-primary-foreground"
            : actual
              ? "bg-umss-blue-100 text-primary"
              : "bg-muted text-muted-foreground",
      )}
      aria-hidden
    >
      {respondida && !item.ejemplo ? (
        <Check className="size-3.5 animate-in duration-200 zoom-in-50 motion-reduce:animate-none" />
      ) : (
        etiqueta
      )}
    </span>
  );
  const texto = item.enunciado ? (
    <span className="pt-0.5">{item.enunciado}</span>
  ) : item.ejemplo ? (
    <span className="pt-0.5">Ejemplo</span>
  ) : null;

  return (
    <li
      id={`pregunta-${item.clave}`}
      aria-current={actual ? "step" : undefined}
      className={cn(
        fila
          ? "relative scroll-mt-40 px-4 py-5 transition-colors duration-300 sm:px-6"
          : "rounded-2xl border bg-card p-4 shadow-card sm:p-5",
        fila &&
          actual &&
          "bg-umss-blue-50/50 before:absolute before:inset-y-3 before:left-0 before:w-1 before:rounded-r-full before:bg-primary",
        item.ejemplo && "border-warning/30",
      )}
    >
      <fieldset
        disabled={bloqueada}
        className={cn(
          "flex min-w-0 flex-col gap-4",
          enLinea && "sm:flex-row sm:items-center sm:gap-6",
        )}
      >
        <legend
          className={cn(
            "mb-4 flex gap-3 text-base leading-snug font-medium",
            enLinea && "sr-only",
          )}
        >
          {insignia}
          {texto ?? (
            // Pregunta solo con imagen: el nombre queda para lectores de pantalla.
            <span className="sr-only">Pregunta {etiqueta}</span>
          )}
        </legend>
        {enLinea && (
          <div
            aria-hidden
            className="flex flex-1 gap-3 text-base leading-snug font-medium"
          >
            {insignia}
            {texto}
          </div>
        )}

        {item.imagen && (
          <ImagenPrueba
            id={item.imagen}
            alt={`Imagen de la pregunta ${etiqueta}`}
            className="-mt-2 h-40 w-full max-w-md border sm:h-48"
          />
        )}

        {tipo === "texto_abierto" ? (
          <Textarea
            value={typeof respuesta === "string" ? respuesta : ""}
            onChange={(e) => onResponder(item.clave, e.target.value)}
            placeholder="Escribe tu respuesta"
            className="min-h-24 text-base md:text-base"
          />
        ) : tipo === "lista_palabras" ? (
          <ListaPalabras
            palabras={Array.isArray(respuesta) ? (respuesta as string[]) : []}
            onCambiar={(p) => onResponder(item.clave, p)}
            letra={letra}
            bloqueada={bloqueada}
          />
        ) : (
          <div
            className={cn(
              "grid gap-2",
              conImagenes
                ? "grid-cols-2 sm:grid-cols-3"
                : tipo === "si_no"
                  ? cn("grid-cols-2", enLinea && "sm:w-56 sm:shrink-0")
                  : cn(
                      "grid-cols-1",
                      opciones.length >= 4 &&
                        opciones.every((o) => o.texto.length <= 28) &&
                        "sm:grid-cols-2",
                    ),
              tipo === "likert" &&
                opciones.length <= 5 &&
                "sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]",
            )}
          >
            {opciones.map((o, k) => {
              const multiple = tipo === "seleccion_multiple";
              const elegida = multiple
                ? Array.isArray(respuesta) && (respuesta as number[]).includes(k)
                : respuesta === k;
              const marcarClave = retroalimentacion && tieneClave && esCorrecta(k);
              const marcarError =
                retroalimentacion && tieneClave && elegida && !esCorrecta(k);
              return (
                <label
                  key={k}
                  className={cn(
                    "relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-[15px] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] has-focus-visible:ring-3 motion-reduce:active:scale-100 has-focus-visible:ring-ring/40 has-disabled:cursor-not-allowed",
                    !retroalimentacion && "has-disabled:opacity-60",
                    o.imagen && "flex-col items-start",
                    marcarClave
                      ? "border-success bg-success-soft font-medium text-success"
                      : marcarError
                        ? "border-destructive/60 bg-destructive/5 text-destructive"
                        : elegida
                          ? "border-primary bg-umss-blue-50 font-medium text-primary"
                          : "border-border hover:border-umss-blue-200 hover:bg-umss-blue-50/40",
                  )}
                >
                  <input
                    type={multiple ? "checkbox" : "radio"}
                    name={`p-${item.clave}`}
                    checked={elegida}
                    aria-label={o.texto || `Opción ${String.fromCharCode(97 + k)}`}
                    onChange={() => {
                      if (!multiple) return onResponder(item.clave, k);
                      const actuales = Array.isArray(respuesta)
                        ? (respuesta as number[])
                        : [];
                      onResponder(
                        item.clave,
                        elegida
                          ? actuales.filter((x) => x !== k)
                          : [...actuales, k].sort((a, b) => a - b),
                      );
                    }}
                    className="absolute inset-0 z-10 size-full cursor-pointer appearance-none rounded-xl outline-none disabled:cursor-not-allowed"
                  />
                  <span className="pointer-events-none flex items-center gap-3">
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center border-2 transition-colors",
                        multiple ? "rounded-md" : "rounded-full",
                        elegida ? "border-current" : "border-muted-foreground/40",
                      )}
                    >
                      {elegida &&
                        (multiple ? (
                          <Check className="size-3.5" strokeWidth={3} />
                        ) : (
                          <span className="size-2.5 animate-in rounded-full bg-current duration-150 zoom-in-0 motion-reduce:animate-none" />
                        ))}
                    </span>
                    {!comunes && (
                      <span className="font-mono text-sm text-muted-foreground">
                        {String.fromCharCode(97 + k)})
                      </span>
                    )}
                    {o.texto}
                  </span>
                  {o.imagen && (
                    <ImagenPrueba
                      id={o.imagen}
                      alt={o.texto || `Opción ${String.fromCharCode(97 + k)}`}
                      className="pointer-events-none aspect-square w-full"
                    />
                  )}
                </label>
              );
            })}
          </div>
        )}

        {retroalimentacion && (
          <div
            role="status"
            className={cn(
              "flex gap-2.5 rounded-xl px-4 py-3 text-sm",
              veredicto === false
                ? "bg-destructive/5 text-destructive"
                : "bg-success-soft text-success",
            )}
          >
            {veredicto === false ? (
              <X className="mt-0.5 size-4 shrink-0" aria-hidden />
            ) : (
              <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            )}
            <span className="text-foreground">
              <span className="font-semibold">
                {veredicto === null
                  ? "Respuesta registrada."
                  : veredicto
                    ? "¡Correcto!"
                    : "No es correcto. La respuesta correcta está marcada en verde."}
              </span>{" "}
              {item.explicacion}
            </span>
          </div>
        )}
        {pie}
      </fieldset>
    </li>
  );
}

/** Una palabra por entrada: Enter la agrega; se pueden pegar varias separadas por comas o líneas. */
function ListaPalabras({
  palabras,
  onCambiar,
  letra,
  bloqueada,
}: {
  palabras: string[];
  onCambiar: (palabras: string[]) => void;
  letra: string;
  bloqueada: boolean;
}) {
  const [texto, setTexto] = useState("");
  const agregar = (valor: string) => {
    const nuevas = valor
      .split(/[\n,;]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (nuevas.length) onCambiar([...palabras, ...nuevas]);
    setTexto("");
  };

  return (
    <div className="flex flex-col gap-3">
      {letra && (
        <p className="text-sm text-muted-foreground">
          Palabras que empiecen con{" "}
          <span className="rounded-md bg-umss-blue-50 px-2 py-0.5 font-mono text-base font-semibold text-primary uppercase">
            {letra}
          </span>
        </p>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          agregar(texto);
        }}
      >
        <Input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onPaste={(e) => {
            const pegado = e.clipboardData.getData("text");
            if (!/[\n,;]/.test(pegado)) return;
            e.preventDefault();
            agregar(pegado);
          }}
          placeholder="Escribe una palabra y presiona Enter"
          aria-label="Nueva palabra"
          className="h-11 text-base md:text-base"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <Button
          type="submit"
          size="lg"
          variant="outline"
          disabled={bloqueada || !texto.trim()}
        >
          Agregar
        </Button>
      </form>
      {palabras.length > 0 && (
        <ol
          className="grid grid-cols-2 gap-x-4 gap-y-1 text-[15px] sm:grid-cols-3"
          aria-label="Palabras escritas"
        >
          {palabras.map((p, i) => (
            <li key={i} className="group/palabra flex items-center gap-2 border-b py-1">
              <span className="w-6 text-right text-xs text-muted-foreground tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{p}</span>
              <button
                type="button"
                onClick={() => onCambiar(palabras.filter((_, j) => j !== i))}
                aria-label={`Quitar ${p}`}
                className="text-muted-foreground opacity-0 group-hover/palabra:opacity-100 hover:text-destructive focus-visible:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Resultado({
  prueba,
  respuestas,
  letras,
  onReiniciar,
}: {
  prueba: PruebaInput;
  respuestas: Respuestas;
  letras: Record<string, string>;
  onReiniciar: () => void;
}) {
  const [anuladas, setAnuladas] = useState<Record<string, string[]>>({});
  const r = calcularPuntajes(prueba, respuestas, { letras, anuladas });
  const abiertas = prueba.secciones
    .filter((s) => s.tipoRespuesta === "texto_abierto")
    .reduce((n, s) => n + s.items.filter((i) => !i.ejemplo).length, 0);
  const listas = prueba.secciones.flatMap((s) =>
    s.tipoRespuesta === "lista_palabras"
      ? s.items
          .filter((i) => !i.ejemplo)
          .map((item) => ({
            seccion: s,
            item,
            letra: s.letra ?? letras[s.clave] ?? null,
          }))
      : [],
  );

  return (
    <section className="flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-card sm:p-8">
      <div className="flex flex-col items-start gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success">
          <CircleCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Fin de la prueba</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            El evaluado verá solo un mensaje de agradecimiento. Lo siguiente es para que
            verifiques la calificación.
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Dato etiqueta="Respondidas" valor={`${r.respondidas} / ${r.total}`} />
        {r.preguntasConRespuestaCorrecta > 0 && (
          <>
            <Dato
              etiqueta="Aciertos"
              valor={`${r.aciertos} / ${r.preguntasConRespuestaCorrecta}`}
            />
            <Dato etiqueta="Errores" valor={String(r.errores)} />
          </>
        )}
        {abiertas > 0 && (
          <Dato etiqueta="Abiertas (revisión manual)" valor={String(abiertas)} />
        )}
      </dl>

      {r.escalas.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Puntaje bruto (P.B.) por escala</h2>
          <ul className="flex flex-col divide-y rounded-xl border">
            {r.escalas.map((e) => (
              <li
                key={e.clave}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_auto]"
              >
                <span className="flex min-w-0 items-center gap-2" title={e.nombre}>
                  <span className="rounded-md bg-umss-blue-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-primary">
                    {e.codigo}
                  </span>
                  <span className="truncate text-muted-foreground">{e.nombre}</span>
                </span>
                <span className="text-right text-lg font-semibold tabular-nums sm:order-last">
                  {e.puntaje}
                  {e.maximo !== null && (
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      / {e.maximo}
                    </span>
                  )}
                </span>
                <div className="col-span-full flex flex-col gap-1.5 sm:col-span-1">
                  {e.maximo !== null && (
                    <div
                      className="h-2 overflow-hidden rounded-full bg-muted"
                      aria-hidden
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${e.maximo ? Math.max(0, (e.puntaje / e.maximo) * 100) : 0}%`,
                        }}
                      />
                    </div>
                  )}
                  {(e.aciertos > 0 || e.errores > 0 || e.penalizacionError > 0) && (
                    <span className="text-xs text-muted-foreground">
                      {e.aciertos} {e.aciertos === 1 ? "acierto" : "aciertos"} ·{" "}
                      {e.errores} {e.errores === 1 ? "error" : "errores"}
                      {e.puntos > 0 && ` · ${e.puntos} puntos`} · P.B. ={" "}
                      {formulaPuntaje(e.penalizacionError).toLowerCase()}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          La prueba no tiene escalas, así que no se calculan puntajes.
        </p>
      )}

      {listas.map(({ item, letra }) => (
        <RevisionPalabras
          key={item.clave}
          item={item}
          letra={letra}
          palabras={(respuestas[item.clave] as string[] | undefined) ?? []}
          anuladas={anuladas[item.clave] ?? []}
          onAnular={(normal) =>
            setAnuladas((a) => {
              const actuales = a[item.clave] ?? [];
              return {
                ...a,
                [item.clave]: actuales.includes(normal)
                  ? actuales.filter((x) => x !== normal)
                  : [...actuales, normal],
              };
            })
          }
        />
      ))}

      <div className="flex flex-wrap gap-2 border-t pt-5">
        <Button variant="outline" onClick={onReiniciar}>
          <RotateCcw data-icon="inline-start" /> Volver a empezar
        </Button>
        <Link href="/pruebas" className={buttonVariants({ variant: "ghost" })}>
          Ir al banco de pruebas
        </Link>
      </div>
    </section>
  );
}

const ESTADO_PALABRA: Record<EstadoPalabra, { texto: string; clase: string }> = {
  valida: { texto: "Cuenta", clase: "border-success/30 bg-success-soft text-success" },
  repetida: {
    texto: "Repetida",
    clase: "border-border bg-muted text-muted-foreground line-through",
  },
  otra_letra: {
    texto: "Otra letra",
    clase: "border-border bg-muted text-muted-foreground line-through",
  },
  anulada: {
    texto: "Anulada",
    clase: "border-destructive/30 bg-destructive/5 text-destructive line-through",
  },
};

/** Conteo asistido: la plataforma descarta lo evidente y el evaluador anula lo inválido. */
function RevisionPalabras({
  item,
  letra,
  palabras,
  anuladas,
  onAnular,
}: {
  item: ItemInput;
  letra: string | null;
  palabras: string[];
  anuladas: string[];
  onAnular: (normal: string) => void;
}) {
  const revisadas = revisarPalabras(palabras, letra, anuladas);
  const validas = revisadas.filter((p) => p.estado === "valida").length;
  return (
    <div className="flex flex-col gap-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">
          Revisión de palabras{letra && ` · letra ${letra.toUpperCase()}`}
        </h2>
        <span className="text-sm">
          <span className="text-lg font-semibold tabular-nums">{validas}</span>{" "}
          <span className="text-muted-foreground">válidas de {revisadas.length}</span>
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        {item.enunciado} — Se descartan solas las repetidas y las que no empiezan con la
        letra. Toca una palabra para anularla (p. ej. aumentativos o diminutivos) o para
        restaurarla.
      </p>
      {revisadas.length === 0 ? (
        <p className="text-sm text-muted-foreground">No se escribieron palabras.</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {revisadas.map((p, i) => {
            const estilo = ESTADO_PALABRA[p.estado];
            const anulable = p.estado === "valida" || p.estado === "anulada";
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={!anulable}
                  onClick={() => onAnular(p.normal)}
                  title={estilo.texto}
                  aria-label={`${p.texto}: ${estilo.texto}`}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-sm transition-colors enabled:cursor-pointer enabled:hover:border-current",
                    estilo.clase,
                  )}
                >
                  {p.texto}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="rounded-xl bg-muted/60 px-4 py-3">
      <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
      <dd className="mt-0.5 text-xl font-semibold tabular-nums">{valor}</dd>
    </div>
  );
}

/** Segundos restantes, o null si la sección no tiene límite. */
function useCuentaRegresiva(limiteSeg: number | null) {
  const [restante, setRestante] = useState(limiteSeg);
  useEffect(() => {
    if (!limiteSeg) return;
    const fin = Date.now() + limiteSeg * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
      setRestante(s);
      if (s === 0) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [limiteSeg]);
  return restante;
}

function formatear(seg: number) {
  return `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, "0")}`;
}

function formatearMinutos(seg: number) {
  const min = seg / 60;
  if (Number.isInteger(min)) return `${min} ${min === 1 ? "minuto" : "minutos"}`;
  return formatear(seg);
}
