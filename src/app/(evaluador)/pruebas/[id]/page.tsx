import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Check, Clock, GraduationCap, Type } from "lucide-react";

import { obtenerPrueba } from "@/backend/modules/pruebas/pruebas.service";
import { AccionesPrueba } from "@/frontend/pruebas/acciones-prueba";
import { EstadoBadge } from "@/frontend/pruebas/estado-badge";
import { IconoTipo } from "@/frontend/pruebas/icono-tipo";
import { ImagenPrueba } from "@/frontend/pruebas/imagen-prueba";
import {
  ETIQUETA_TIPO_PRUEBA,
  ETIQUETA_TIPO_RESPUESTA,
  usaOpcionesComunes,
  type PruebaInput,
} from "@/shared/pruebas/esquema";
import { formulaPuntaje } from "@/shared/pruebas/puntaje";
import { cn } from "@/shared/utils/cn";

export async function generateMetadata({
  params,
}: PageProps<"/pruebas/[id]">): Promise<Metadata> {
  await connection();
  const prueba = await obtenerPrueba((await params).id);
  return { title: prueba?.datos.nombre ?? "Prueba no encontrada" };
}

export default async function PruebaPage({ params }: PageProps<"/pruebas/[id]">) {
  await connection();
  const { id } = await params;
  const prueba = await obtenerPrueba(id);
  if (!prueba) notFound();

  const { datos } = prueba;
  const codigo = new Map(datos.escalas.map((e) => [e.clave, e.codigo]));
  const totalPreguntas = datos.secciones.reduce(
    (n, s) => n + s.items.filter((i) => !i.ejemplo).length,
    0,
  );
  const usos = contarPreguntasPorEscala(datos);

  return (
    <main className="flex flex-col gap-6">
      <Link
        href="/pruebas"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Banco de pruebas
      </Link>

      <header className="flex flex-col gap-5 rounded-xl border bg-card p-5 shadow-card sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 gap-4">
          <IconoTipo tipo={datos.tipo} className="size-12" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {datos.nombre}
              </h1>
              <EstadoBadge estado={prueba.estado} />
            </div>
            <p className="mt-1 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
              {datos.sigla && (
                <span className="font-mono font-medium text-foreground">
                  {datos.sigla}
                </span>
              )}
              <span>{ETIQUETA_TIPO_PRUEBA[datos.tipo]}</span>
              <span aria-hidden>·</span>
              <span>
                {datos.secciones.length}{" "}
                {datos.secciones.length === 1 ? "sección" : "secciones"}
              </span>
              <span aria-hidden>·</span>
              <span>{totalPreguntas} preguntas</span>
              {datos.edadMinima != null && (
                <>
                  <span aria-hidden>·</span>
                  <span>desde {datos.edadMinima} años</span>
                </>
              )}
            </p>
          </div>
        </div>
        <AccionesPrueba id={prueba.id} estado={prueba.estado} />
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex flex-col gap-4">
          {datos.secciones.length === 0 && (
            <p className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
              Esta prueba todavía no tiene secciones. Edítala para agregar preguntas.
            </p>
          )}
          {datos.secciones.map((s, i) => (
            <section
              key={s.clave}
              className="overflow-hidden rounded-xl border bg-card shadow-card"
            >
              <div className="flex flex-wrap items-center gap-3 border-b bg-muted/40 px-5 py-3.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <h2 className="font-semibold">{s.titulo}</h2>
                <div className="ml-auto flex flex-wrap gap-1.5">
                  <Etiqueta>{ETIQUETA_TIPO_RESPUESTA[s.tipoRespuesta]}</Etiqueta>
                  {s.tipoRespuesta === "lista_palabras" && (
                    <Etiqueta>
                      <Type className="size-3" />{" "}
                      {s.letra ? `Letra ${s.letra.toUpperCase()}` : "Letra al aplicar"}
                    </Etiqueta>
                  )}
                  {s.tiempoLimiteSeg && (
                    <Etiqueta>
                      <Clock className="size-3" /> {formatearTiempo(s.tiempoLimiteSeg)}
                    </Etiqueta>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 px-5 py-4">
                {(s.instrucciones || usaOpcionesComunes(s.tipoRespuesta)) && (
                  <div className="flex flex-col gap-2 text-sm">
                    {s.instrucciones && (
                      <p className="whitespace-pre-line text-muted-foreground">
                        {s.instrucciones}
                      </p>
                    )}
                    {usaOpcionesComunes(s.tipoRespuesta) && (
                      <ul
                        className="flex flex-wrap gap-1.5"
                        aria-label="Opciones de respuesta"
                      >
                        {s.opcionesComunes.map((o) => (
                          <li
                            key={o.texto}
                            className="rounded-md border bg-card px-2 py-0.5 text-xs"
                          >
                            {o.texto}{" "}
                            <span className="font-mono text-muted-foreground">
                              = {o.valor}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {s.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Sin preguntas.</p>
                ) : (
                  <ol className="-mx-2 flex flex-col text-sm">
                    {numerar(s.items).map(({ item, numero }) => (
                      <li
                        key={item.clave}
                        className={cn(
                          "flex gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50",
                          item.ejemplo && "bg-warning-soft/40 hover:bg-warning-soft/60",
                        )}
                      >
                        <span
                          className={cn(
                            "w-7 shrink-0 text-right text-muted-foreground tabular-nums",
                            item.ejemplo && "font-medium text-warning",
                          )}
                        >
                          {numero}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          {item.enunciado && (
                            <p className="leading-relaxed">{item.enunciado}</p>
                          )}
                          {item.imagen && (
                            <ImagenPrueba
                              id={item.imagen}
                              alt={`Imagen de la pregunta ${numero}`}
                              className="h-28 w-48 border"
                            />
                          )}
                          {item.opcionCorrecta !== null && (
                            <span className="inline-flex w-fit items-center gap-1 rounded-md bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                              <Check className="size-3.5" aria-hidden />
                              <span className="sr-only">Respuesta correcta:</span>
                              {s.opcionesComunes[item.opcionCorrecta]?.texto}
                            </span>
                          )}
                          {item.opciones.length > 0 && (
                            <ul
                              className={cn(
                                "grid gap-1",
                                item.opciones.some((o) => o.imagen)
                                  ? "grid-cols-3 sm:grid-cols-6"
                                  : "sm:grid-cols-2",
                              )}
                            >
                              {item.opciones.map((o, k) => (
                                <li
                                  key={k}
                                  className={cn(
                                    "flex flex-wrap items-center gap-1.5 rounded-md px-2 py-1",
                                    o.esCorrecta
                                      ? "bg-success-soft font-medium text-success"
                                      : "text-muted-foreground",
                                  )}
                                >
                                  <span className="font-mono text-xs">
                                    {String.fromCharCode(97 + k)})
                                  </span>
                                  {o.texto}
                                  {o.esCorrecta && (
                                    <Check
                                      className="size-3.5"
                                      aria-label="respuesta correcta"
                                    />
                                  )}
                                  {o.escalaClave && (
                                    <ChipEscala>
                                      {codigo.get(o.escalaClave)}
                                      {o.valor !== 1 ? ` +${o.valor}` : ""}
                                    </ChipEscala>
                                  )}
                                  {o.imagen && (
                                    <ImagenPrueba
                                      id={o.imagen}
                                      alt={
                                        o.texto || `Opción ${String.fromCharCode(97 + k)}`
                                      }
                                      className="aspect-square w-full border"
                                    />
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                          {item.ejemplo && item.explicacion && (
                            <p className="flex gap-1.5 text-xs text-muted-foreground">
                              <GraduationCap className="mt-px size-3.5 shrink-0 text-warning" />
                              {item.explicacion}
                            </p>
                          )}
                        </div>
                        {item.escalaClave && (
                          <ChipEscala inverso={item.inverso}>
                            {item.inverso ? "−" : ""}
                            {codigo.get(item.escalaClave)}
                          </ChipEscala>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          ))}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          {(datos.descripcion || datos.instrucciones) && (
            <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 text-sm shadow-card">
              {datos.descripcion && (
                <Bloque titulo="Descripción">{datos.descripcion}</Bloque>
              )}
              {datos.instrucciones && (
                <Bloque titulo="Instrucciones para el evaluado">
                  {datos.instrucciones}
                </Bloque>
              )}
            </section>
          )}
          <section className="rounded-xl border bg-card p-5 shadow-card">
            <h2 className="text-sm font-semibold">Escalas</h2>
            {datos.escalas.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Sin escalas: no se calcularán puntajes.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-1">
                {datos.escalas.map((e) => (
                  <li
                    key={e.clave}
                    className="flex items-center gap-3 text-sm"
                    title={e.descripcion || undefined}
                  >
                    <span className="flex h-7 min-w-9 items-center justify-center rounded-md bg-umss-blue-50 px-1.5 font-mono text-xs font-semibold text-primary">
                      {e.codigo}
                    </span>
                    <span className="flex-1 truncate">{e.nombre}</span>
                    <span className="flex flex-col items-end text-xs text-muted-foreground tabular-nums">
                      <span>{usos.get(e.clave) ?? 0} preg.</span>
                      {e.penalizacionError > 0 && (
                        <span title="Fórmula del puntaje bruto">
                          {formulaPuntaje(e.penalizacionError)}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}

function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-medium text-muted-foreground ring-1 ring-border">
      {children}
    </span>
  );
}

function ChipEscala({
  children,
  inverso = false,
}: {
  children: React.ReactNode;
  inverso?: boolean;
}) {
  return (
    <span
      className={cn(
        "h-fit shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold",
        inverso ? "bg-warning-soft text-warning" : "bg-umss-blue-50 text-primary",
      )}
      title={inverso ? "Puntúa al revés" : undefined}
    >
      {children}
    </span>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {titulo}
      </h2>
      <p className="mt-1.5 leading-relaxed whitespace-pre-line">{children}</p>
    </div>
  );
}

function contarPreguntasPorEscala(prueba: PruebaInput) {
  const usos = new Map<string, number>();
  for (const s of prueba.secciones) {
    for (const i of s.items) {
      if (i.ejemplo) continue;
      const claves = new Set<string>();
      if (i.escalaClave) claves.add(i.escalaClave);
      for (const o of i.opciones) if (o.escalaClave) claves.add(o.escalaClave);
      for (const c of claves) usos.set(c, (usos.get(c) ?? 0) + 1);
    }
  }
  return usos;
}

/** E1, E2… para los ejemplos y 1, 2… para las preguntas. */
function numerar<T extends { ejemplo: boolean }>(items: T[]) {
  let e = 0;
  let n = 0;
  return items.map((item) => ({ item, numero: item.ejemplo ? `E${++e}` : String(++n) }));
}

function formatearTiempo(seg: number) {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}
