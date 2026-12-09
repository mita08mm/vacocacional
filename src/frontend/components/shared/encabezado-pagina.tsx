import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/shared/utils/cn";

export type Miga = { etiqueta: string; href?: string };

/** Ruta de navegación: dónde estoy y cómo subir un nivel. La última miga es la página actual. */
export function Migas({ migas, className }: { migas: Miga[]; className?: string }) {
  return (
    <nav aria-label="Ruta de navegación" className={cn("min-w-0", className)}>
      <ol className="flex min-w-0 items-center gap-1 text-xs font-medium text-muted-foreground">
        {migas.map((m, i) => {
          const ultima = i === migas.length - 1;
          return (
            <li
              key={`${i}-${m.etiqueta}`}
              // En móvil solo queda el nivel al que se vuelve: el actual ya es el título.
              className={cn(
                "flex min-w-0 items-center gap-1",
                migas.length > 2 && (i === 0 || ultima) && "max-sm:hidden",
                migas.length > 2 && i === 1 && "max-sm:[&>svg:first-child]:hidden",
              )}
            >
              {i > 0 && <ChevronRight className="size-3 shrink-0 opacity-60" aria-hidden />}
              {m.href && !ultima ? (
                <Link
                  href={m.href}
                  className="truncate rounded-sm transition-colors outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {m.etiqueta}
                </Link>
              ) : (
                <span
                  className={cn("truncate", ultima && "text-foreground/80")}
                  aria-current={ultima ? "page" : undefined}
                >
                  {m.etiqueta}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Encabezado único de las páginas del evaluador: una banda fija arriba, siempre en el
 * mismo lugar y con el mismo orden (ruta › título y datos › acciones a la derecha).
 */
export function EncabezadoPagina({
  migas,
  titulo,
  insignia,
  descripcion,
  acciones,
  className,
}: {
  migas: Miga[];
  titulo: React.ReactNode;
  insignia?: React.ReactNode;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "z-20 -mx-4 -mt-6 border-b bg-background/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:sticky lg:top-0 lg:-mx-10 lg:-mt-10 lg:px-10 lg:py-5",
        className,
      )}
    >
      <Migas className="mb-2" migas={[{ etiqueta: "Evaluación" }, ...migas]} />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="min-w-0 text-xl font-semibold tracking-tight text-balance text-foreground sm:text-2xl">
              {titulo}
            </h1>
            {insignia}
          </div>
          {descripcion && (
            <div className="max-w-3xl text-sm text-muted-foreground">{descripcion}</div>
          )}
        </div>
        {acciones && (
          <div className="flex flex-wrap items-center gap-2">{acciones}</div>
        )}
      </div>
    </header>
  );
}
