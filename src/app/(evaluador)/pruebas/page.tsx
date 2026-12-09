import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ChevronRight, ClipboardList, Plus, Search, SearchX } from "lucide-react";

import { listarPruebas } from "@/backend/modules/pruebas/pruebas.service";
import { EncabezadoPagina } from "@/frontend/components/shared/encabezado-pagina";
import { buttonVariants } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { EstadoBadge } from "@/frontend/pruebas/estado-badge";
import { IconoTipo } from "@/frontend/pruebas/icono-tipo";
import { ImportarPrueba } from "@/frontend/pruebas/importar-prueba";
import { ETIQUETA_TIPO_PRUEBA } from "@/shared/pruebas/esquema";
import { cn } from "@/shared/utils/cn";

export const metadata: Metadata = { title: "Banco de pruebas" };

const fecha = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium" });

export default async function PruebasPage({ searchParams }: PageProps<"/pruebas">) {
  await connection();
  const params = await searchParams;
  const archivadas = params.ver === "archivadas";
  const busqueda = typeof params.q === "string" ? params.q : "";
  const lista = await listarPruebas({ archivadas, busqueda });

  return (
    <main className="flex flex-col gap-6">
      <EncabezadoPagina
        migas={[{ etiqueta: "Banco de pruebas" }]}
        titulo="Banco de pruebas"
        descripcion="Los instrumentos que el Gabinete carga, revisa y publica para aplicarlos."
        acciones={
          <>
            <ImportarPrueba />
            <Link href="/pruebas/nueva" className={buttonVariants()}>
              <Plus data-icon="inline-start" />
              Nueva prueba
            </Link>
          </>
        }
      />

      <section className="overflow-hidden rounded-xl border bg-card shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <nav
            aria-label="Filtrar por estado"
            className="inline-flex rounded-lg bg-muted p-1 text-sm"
          >
            <Pestana href={conBusqueda("/pruebas", busqueda)} activa={!archivadas}>
              Activas
            </Pestana>
            <Pestana
              href={conBusqueda("/pruebas?ver=archivadas", busqueda)}
              activa={archivadas}
            >
              Archivadas
            </Pestana>
          </nav>
          <form className="relative w-full sm:max-w-xs" action="/pruebas" role="search">
            {archivadas && <input type="hidden" name="ver" value="archivadas" />}
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={busqueda}
              placeholder="Buscar por nombre o sigla"
              className="pl-9"
              aria-label="Buscar pruebas"
            />
          </form>
        </div>

        {lista.length === 0 ? (
          <Vacio busqueda={busqueda} archivadas={archivadas} />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs font-medium text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Prueba</th>
                <th className="hidden px-4 py-2.5 font-medium md:table-cell">Tipo</th>
                <th className="hidden px-4 py-2.5 text-right font-medium sm:table-cell">
                  Preguntas
                </th>
                <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Estado</th>
                <th className="hidden px-4 py-2.5 font-medium lg:table-cell">
                  Actualizada
                </th>
                <th className="hidden w-10 sm:table-cell" aria-hidden />
              </tr>
            </thead>
            <tbody className="divide-y">
              {lista.map((p) => (
                <tr
                  key={p.id}
                  className="group relative transition-colors hover:bg-umss-blue-50/60"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <IconoTipo tipo={p.tipo} />
                      <div className="min-w-0">
                        <Link
                          href={`/pruebas/${p.id}`}
                          className="font-medium text-foreground outline-none group-hover:text-primary after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                        >
                          {p.nombre}
                        </Link>
                        <p className="text-xs text-muted-foreground sm:truncate">
                          {p.sigla && <span className="font-mono">{p.sigla} · </span>}
                          <span className="md:hidden">
                            {ETIQUETA_TIPO_PRUEBA[p.tipo]} ·{" "}
                          </span>
                          {p.secciones} {p.secciones === 1 ? "sección" : "secciones"}
                        </p>
                        <EstadoBadge estado={p.estado} className="mt-1.5 sm:hidden" />
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3.5 text-muted-foreground md:table-cell">
                    {ETIQUETA_TIPO_PRUEBA[p.tipo]}
                  </td>
                  <td className="hidden px-4 py-3.5 text-right font-medium tabular-nums sm:table-cell">
                    {p.preguntas}
                  </td>
                  <td className="hidden px-4 py-3.5 sm:table-cell">
                    <EstadoBadge estado={p.estado} />
                  </td>
                  <td className="hidden px-4 py-3.5 text-muted-foreground lg:table-cell">
                    {fecha.format(p.updatedAt)}
                  </td>
                  <td className="hidden pr-4 text-muted-foreground/60 group-hover:text-primary sm:table-cell">
                    <ChevronRight className="size-4" aria-hidden />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

function Vacio({ busqueda, archivadas }: { busqueda: string; archivadas: boolean }) {
  const Icono = busqueda ? SearchX : ClipboardList;
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-umss-blue-50 text-primary">
        <Icono className="size-5" aria-hidden />
      </span>
      <div>
        <p className="font-medium">
          {busqueda
            ? `Ninguna prueba coincide con «${busqueda}»`
            : archivadas
              ? "No hay pruebas archivadas"
              : "Todavía no hay pruebas"}
        </p>
        {!busqueda && !archivadas && (
          <p className="mt-1 text-sm text-muted-foreground">
            Crea la primera o importa un archivo exportado desde la plataforma.
          </p>
        )}
      </div>
      {!busqueda && !archivadas && (
        <Link href="/pruebas/nueva" className={cn(buttonVariants(), "mt-2")}>
          <Plus data-icon="inline-start" />
          Nueva prueba
        </Link>
      )}
    </div>
  );
}

function conBusqueda(href: string, q: string) {
  if (!q) return href;
  return `${href}${href.includes("?") ? "&" : "?"}q=${encodeURIComponent(q)}`;
}

function Pestana({
  href,
  activa,
  children,
}: {
  href: string;
  activa: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={activa ? "page" : undefined}
      className={cn(
        "rounded-md px-3 py-1.5 font-medium transition-colors",
        activa
          ? "bg-card text-primary shadow-card"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
