"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  FileText,
  Plus,
  Ruler,
  Save,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { guardarPruebaAction } from "@/backend/actions/pruebas.actions";
import { Button, buttonVariants } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { EncabezadoPagina } from "@/frontend/components/shared/encabezado-pagina";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { Textarea } from "@/frontend/components/ui/textarea";
import {
  ETIQUETA_TIPO_PRUEBA,
  mensajesDeError,
  pruebaSchema,
  TIPOS_PRUEBA,
  type EscalaInput,
  type EstadoPrueba,
  type PruebaInput,
  type SeccionInput,
  type TipoPrueba,
} from "@/shared/pruebas/esquema";
import { nuevaEscala, nuevaSeccion } from "@/shared/pruebas/plantillas";
import { nuevaClave } from "@/shared/utils/clave";

import { Campo, enteroONull, Panel, Select } from "./campos";
import { mover, SeccionEditor } from "./seccion-editor";

type Props = {
  /** null = prueba nueva. */
  id: string | null;
  estado?: EstadoPrueba;
  inicial: PruebaInput;
};

export function EditorPrueba({ id, estado, inicial }: Props) {
  const router = useRouter();
  const [prueba, setPrueba] = useState(inicial);
  const [sucio, setSucio] = useState(false);
  const [errores, setErrores] = useState<string[]>([]);
  const [guardando, startTransition] = useTransition();
  const [panel, setPanel] = useState<string>(PANEL_DATOS);
  const listaRef = useRef<HTMLDivElement>(null);

  // Mantiene visible la pestaña activa dentro de la franja (solo desplaza en horizontal).
  useEffect(() => {
    const lista = listaRef.current;
    const activa = lista?.querySelector<HTMLElement>("[data-active]");
    if (!lista || !activa) return;
    const l = lista.getBoundingClientRect();
    const a = activa.getBoundingClientRect();
    if (a.left >= l.left && a.right <= l.right) return;
    lista.scrollBy({ left: a.left - l.left - (l.width - a.width) / 2, behavior: "smooth" });
  }, [panel]);

  // Avisar antes de cerrar o recargar la pestaña con cambios sin guardar.
  useEffect(() => {
    if (!sucio) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [sucio]);

  const actualizar = useCallback((fn: (p: PruebaInput) => PruebaInput) => {
    setPrueba(fn);
    setSucio(true);
  }, []);

  const cambiarSeccion = useCallback(
    (clave: string, fn: (s: SeccionInput) => SeccionInput) =>
      actualizar((p) => ({
        ...p,
        secciones: p.secciones.map((s) => (s.clave === clave ? fn(s) : s)),
      })),
    [actualizar],
  );
  const moverSeccion = useCallback(
    (clave: string, delta: -1 | 1) =>
      actualizar((p) => ({ ...p, secciones: mover(p.secciones, clave, delta) })),
    [actualizar],
  );
  const eliminarSeccion = useCallback(
    (clave: string) => {
      // Al quitar la sección abierta se pasa a la anterior (o a los datos generales).
      setPanel((actual) => {
        if (actual !== clave) return actual;
        const i = prueba.secciones.findIndex((s) => s.clave === clave);
        return (
          prueba.secciones[i - 1]?.clave ?? prueba.secciones[i + 1]?.clave ?? PANEL_DATOS
        );
      });
      actualizar((p) => ({
        ...p,
        secciones: p.secciones.filter((s) => s.clave !== clave),
      }));
    },
    [actualizar, prueba.secciones],
  );

  function agregarSeccion() {
    const seccion = nuevaSeccion(nuevaClave(), prueba.secciones.length + 1);
    actualizar((p) => ({ ...p, secciones: [...p.secciones, seccion] }));
    setPanel(seccion.clave);
  }

  const cambiarDatos = (patch: Partial<PruebaInput>) =>
    actualizar((p) => ({ ...p, ...patch }));

  function cambiarEscala(clave: string, patch: Partial<EscalaInput>) {
    actualizar((p) => ({
      ...p,
      escalas: p.escalas.map((e) => (e.clave === clave ? { ...e, ...patch } : e)),
    }));
  }

  function eliminarEscala(escala: EscalaInput) {
    const usos = contarUsos(prueba, escala.clave);
    if (
      usos > 0 &&
      !window.confirm(
        `La escala ${escala.codigo} está asignada a ${usos} preguntas u opciones. Se quitará de todas. ¿Eliminarla?`,
      )
    ) {
      return;
    }
    actualizar((p) => quitarEscala(p, escala.clave));
  }

  function guardar() {
    const validacion = pruebaSchema.safeParse(prueba);
    if (!validacion.success) {
      setErrores(mensajesDeError(validacion.error));
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setErrores([]);
    startTransition(async () => {
      const r = await guardarPruebaAction(id, prueba);
      if (!r.ok) {
        setErrores(r.errores);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setSucio(false);
      toast.success(id ? "Cambios guardados" : "Prueba creada como borrador");
      router.push(`/pruebas/${r.id}`);
    });
  }

  // Los ejemplos de práctica no cuentan como preguntas.
  const totalPreguntas = prueba.secciones.reduce(
    (n, s) => n + s.items.filter((i) => !i.ejemplo).length,
    0,
  );

  return (
    <main className="flex flex-col gap-6">
      <EncabezadoPagina
        migas={[
          { etiqueta: "Banco de pruebas", href: "/pruebas" },
          ...(id ? [{ etiqueta: inicial.nombre, href: `/pruebas/${id}` }] : []),
          { etiqueta: id ? "Editar" : "Nueva prueba" },
        ]}
        titulo={id ? inicial.nombre : "Nueva prueba"}
        insignia={
          sucio && (
            <span className="inline-flex animate-in items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning duration-200 fade-in motion-reduce:animate-none">
              <span className="size-1.5 rounded-full bg-warning" aria-hidden />
              Sin guardar
            </span>
          )
        }
        descripcion={
          <>
            {prueba.escalas.length} escalas · {prueba.secciones.length} secciones ·{" "}
            {totalPreguntas} preguntas
          </>
        }
        acciones={
          <>
            <Link
              href={id ? `/pruebas/${id}` : "/pruebas"}
              className={buttonVariants({ variant: "ghost" })}
            >
              Cancelar
            </Link>
            <Button onClick={guardar} disabled={guardando}>
              <Save data-icon="inline-start" />
              {guardando ? "Guardando…" : "Guardar"}
            </Button>
          </>
        }
      />

      {estado === "publicada" && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          Esta prueba está publicada. Los cambios se aplicarán a las próximas
          evaluaciones.
        </p>
      )}

      {errores.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <p className="flex items-center gap-2 font-medium">
            <AlertCircle className="size-4" /> No se pudo guardar. Revisa lo siguiente:
          </p>
          <ul className="mt-1 list-disc pl-6">
            {errores.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <Tabs
        value={panel}
        onValueChange={(v) => setPanel(String(v))}
        className="flex flex-col gap-6"
      >
        <nav
          aria-label="Partes de la prueba"
          className="flex items-center gap-2 border-b pb-3"
        >
          <TabsList ref={listaRef} className="flex min-w-0 flex-1 justify-start gap-1 overflow-x-auto bg-transparent p-0 [scrollbar-width:none] [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] group-data-horizontal/tabs:h-auto">
            <EntradaNav
              valor={PANEL_DATOS}
              icono={<FileText />}
              etiqueta="Datos generales"
            />
            <EntradaNav
              valor={PANEL_ESCALAS}
              icono={<Ruler />}
              etiqueta="Escalas"
              cuenta={prueba.escalas.length}
            />
            <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden />
            {prueba.secciones.map((s, i) => (
              <EntradaNav
                key={s.clave}
                valor={s.clave}
                icono={
                  <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground transition-colors group-data-active/entrada:bg-primary group-data-active/entrada:text-primary-foreground">
                    {i + 1}
                  </span>
                }
                etiqueta={s.titulo.trim() || `Sección ${i + 1}`}
                cuenta={s.items.filter((i) => !i.ejemplo).length}
              />
            ))}
          </TabsList>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={agregarSeccion}
            aria-label="Agregar sección"
          >
            <Plus data-icon="inline-start" />
            <span className="max-sm:hidden">Sección</span>
          </Button>
        </nav>

        <div className="min-w-0">
          <TabsContent value={PANEL_DATOS} className="animate-in duration-200 fade-in">
            <Panel
              titulo="Datos generales"
              descripcion="Cómo se identifica la prueba y qué lee el evaluado al empezar."
            >
              <div className="grid gap-5 md:grid-cols-4">
                <Campo etiqueta="Nombre" className="md:col-span-2">
                  {(id) => (
                    <Input
                      id={id}
                      value={prueba.nombre}
                      onChange={(e) => cambiarDatos({ nombre: e.target.value })}
                      placeholder="Ej.: Inventario de intereses profesionales"
                      aria-invalid={
                        (errores.length > 0 && prueba.nombre.trim() === "") || undefined
                      }
                    />
                  )}
                </Campo>
                <Campo etiqueta="Sigla">
                  {(id) => (
                    <Input
                      id={id}
                      value={prueba.sigla}
                      onChange={(e) => cambiarDatos({ sigla: e.target.value })}
                      placeholder="Ej.: IPPR"
                      className="font-mono"
                    />
                  )}
                </Campo>
                <Campo etiqueta="Edad mínima">
                  {(id) => (
                    <Input
                      id={id}
                      type="number"
                      min={0}
                      value={prueba.edadMinima ?? ""}
                      onChange={(e) =>
                        cambiarDatos({ edadMinima: enteroONull(e.target.value) })
                      }
                    />
                  )}
                </Campo>
                <Campo etiqueta="Tipo de prueba" className="md:col-span-2">
                  {(id) => (
                    <Select
                      id={id}
                      value={prueba.tipo}
                      onChange={(e) =>
                        cambiarDatos({ tipo: e.target.value as TipoPrueba })
                      }
                    >
                      {TIPOS_PRUEBA.map((t) => (
                        <option key={t} value={t}>
                          {ETIQUETA_TIPO_PRUEBA[t]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Campo>
                <Campo
                  etiqueta="Descripción"
                  ayuda="Para el evaluador: qué mide, autor, edición, notas de aplicación."
                  className="md:col-span-4"
                >
                  {(id) => (
                    <Textarea
                      id={id}
                      value={prueba.descripcion}
                      onChange={(e) => cambiarDatos({ descripcion: e.target.value })}
                    />
                  )}
                </Campo>
                <Campo
                  etiqueta="Instrucciones generales"
                  ayuda="Las ve el evaluado al comenzar la prueba."
                  className="md:col-span-4"
                >
                  {(id) => (
                    <Textarea
                      id={id}
                      value={prueba.instrucciones}
                      onChange={(e) => cambiarDatos({ instrucciones: e.target.value })}
                    />
                  )}
                </Campo>
              </div>
            </Panel>
          </TabsContent>

          <TabsContent value={PANEL_ESCALAS} className="animate-in duration-200 fade-in">
            <Panel
              titulo="Escalas"
              descripcion="Lo que mide la prueba y donde se suman los puntajes. Ej.: R, I, A, S, E, C en Holland; V, E, R, N, F en el PMA."
            >
              <div className="flex flex-col gap-4">
                {prueba.escalas.length > 0 && (
                  <div className="flex flex-col gap-2 text-sm">
                    <div
                      className={`${COLUMNAS_ESCALA} text-xs font-medium text-muted-foreground max-md:hidden`}
                    >
                      <span>Código</span>
                      <span>Nombre</span>
                      <span>Descripción (opcional)</span>
                      <span title="Puntaje bruto = aciertos − (resta por error × errores)">
                        Resta por error
                      </span>
                      <span />
                    </div>
                    {prueba.escalas.map((e) => (
                      <FilaEscala
                        key={e.clave}
                        escala={e}
                        onCambiar={cambiarEscala}
                        onEliminar={eliminarEscala}
                      />
                    ))}
                    <p className="text-xs text-muted-foreground">
                      Puntaje bruto (P.B.) = aciertos − resta × errores. Con 0 cuenta solo
                      los aciertos; con 1, aciertos − errores. Usa la fórmula del manual
                      de la prueba.
                    </p>
                  </div>
                )}
                <Button
                  variant="outline"
                  className="w-fit"
                  onClick={() =>
                    actualizar((p) => ({
                      ...p,
                      escalas: [...p.escalas, nuevaEscala(nuevaClave())],
                    }))
                  }
                >
                  <Plus data-icon="inline-start" /> Agregar escala
                </Button>
              </div>
            </Panel>
          </TabsContent>

          {prueba.secciones.map((s, i) => (
            <TabsContent
              key={s.clave}
              value={s.clave}
              className="animate-in duration-200 fade-in"
            >
              <SeccionEditor
                seccion={s}
                numero={i + 1}
                esPrimera={i === 0}
                esUltima={i === prueba.secciones.length - 1}
                escalas={prueba.escalas}
                onCambiar={cambiarSeccion}
                onMover={moverSeccion}
                onEliminar={eliminarSeccion}
              />
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </main>
  );
}

const PANEL_DATOS = "datos";
const PANEL_ESCALAS = "escalas";

function EntradaNav({
  valor,
  icono,
  etiqueta,
  cuenta,
}: {
  valor: string;
  icono: React.ReactNode;
  etiqueta: string;
  cuenta?: number;
}) {
  return (
    <TabsTrigger
      value={valor}
      className="group/entrada h-9 max-w-56 flex-none justify-start gap-2 rounded-lg px-3 text-muted-foreground after:hidden hover:bg-umss-blue-50 hover:text-primary data-active:bg-card data-active:text-primary data-active:shadow-card"
    >
      <span className="flex size-5 items-center justify-center [&_svg]:size-4">
        {icono}
      </span>
      <span className="truncate">{etiqueta}</span>
      {cuenta !== undefined && (
        <span className="pl-1 text-xs font-normal text-muted-foreground tabular-nums">
          {cuenta}
        </span>
      )}
    </TabsTrigger>
  );
}

const COLUMNAS_ESCALA =
  "grid grid-cols-[5rem_minmax(0,1fr)_5.5rem_auto] items-center gap-2 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1.5fr)_7rem_auto]";

function FilaEscala({
  escala,
  onCambiar,
  onEliminar,
}: {
  escala: EscalaInput;
  onCambiar: (clave: string, patch: Partial<EscalaInput>) => void;
  onEliminar: (escala: EscalaInput) => void;
}) {
  return (
    <div className={COLUMNAS_ESCALA}>
      <Input
        value={escala.codigo}
        onChange={(e) =>
          onCambiar(escala.clave, { codigo: e.target.value.toUpperCase() })
        }
        maxLength={12}
        className="font-mono"
        aria-label="Código de la escala"
        aria-invalid={escala.codigo.trim() === "" || undefined}
      />
      <Input
        value={escala.nombre}
        onChange={(e) => onCambiar(escala.clave, { nombre: e.target.value })}
        aria-label="Nombre de la escala"
        aria-invalid={escala.nombre.trim() === "" || undefined}
      />
      <Input
        value={escala.descripcion}
        onChange={(e) => onCambiar(escala.clave, { descripcion: e.target.value })}
        aria-label="Descripción de la escala"
        placeholder="Descripción"
        className="max-md:order-last max-md:col-span-full"
      />
      <Input
        type="number"
        min={0}
        max={10}
        step="any"
        value={escala.penalizacionError}
        onChange={(e) => {
          const n = Number(e.target.value);
          onCambiar(escala.clave, {
            penalizacionError: Number.isFinite(n) && n >= 0 ? n : 0,
          });
        }}
        className="text-center font-mono"
        aria-label={`Resta por error de la escala ${escala.codigo}`}
        title="Resta por cada error (0 = solo aciertos)"
      />
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onEliminar(escala)}
        aria-label={`Eliminar escala ${escala.codigo}`}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

function contarUsos(prueba: PruebaInput, clave: string) {
  let n = 0;
  for (const s of prueba.secciones) {
    for (const i of s.items) {
      if (i.escalaClave === clave) n++;
      for (const o of i.opciones) if (o.escalaClave === clave) n++;
    }
  }
  return n;
}

function quitarEscala(prueba: PruebaInput, clave: string): PruebaInput {
  const limpiar = <T extends { escalaClave: string | null }>(x: T): T =>
    x.escalaClave === clave ? { ...x, escalaClave: null } : x;
  return {
    ...prueba,
    escalas: prueba.escalas.filter((e) => e.clave !== clave),
    secciones: prueba.secciones.map((s) => ({
      ...s,
      items: s.items.map((i) => ({ ...limpiar(i), opciones: i.opciones.map(limpiar) })),
    })),
  };
}
