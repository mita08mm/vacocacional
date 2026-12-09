"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, FilePlus2, type LucideIcon } from "lucide-react";

import { cn } from "@/shared/utils/cn";

type Destino = { href: string; etiqueta: string; icono: LucideIcon };

// Solo los módulos que ya existen; se agregan a medida que se construyan.
const DESTINOS: Destino[] = [
  { href: "/pruebas", etiqueta: "Banco de pruebas", icono: ClipboardList },
  { href: "/pruebas/nueva", etiqueta: "Nueva prueba", icono: FilePlus2 },
];

/** El destino más específico que contiene la ruta actual. */
function destinoActivo(ruta: string | null) {
  if (ruta === null) return null;
  return (
    DESTINOS.filter((d) => ruta === d.href || ruta.startsWith(`${d.href}/`)).sort(
      (a, b) => b.href.length - a.href.length,
    )[0]?.href ?? null
  );
}

type Orientacion = "vertical" | "horizontal";

export function Navegacion({
  orientacion,
  plegada = false,
}: {
  orientacion: Orientacion;
  plegada?: boolean;
}) {
  // La ruta actual es dato de la URL: se resuelve dentro de Suspense para no
  // bloquear la navegación; mientras tanto se muestra el menú sin marcar.
  return (
    <Suspense fallback={<Enlaces orientacion={orientacion} plegada={plegada} ruta={null} />}>
      <EnlacesConRuta orientacion={orientacion} plegada={plegada} />
    </Suspense>
  );
}

function EnlacesConRuta({
  orientacion,
  plegada,
}: {
  orientacion: Orientacion;
  plegada: boolean;
}) {
  return <Enlaces orientacion={orientacion} plegada={plegada} ruta={usePathname()} />;
}

function Enlaces({
  orientacion,
  plegada,
  ruta,
}: {
  orientacion: Orientacion;
  plegada: boolean;
  ruta: string | null;
}) {
  return (
    <nav
      aria-label="Principal"
      className={cn(
        "flex gap-1",
        orientacion === "vertical" ? "flex-col" : "items-center",
      )}
    >
      {DESTINOS.map(({ href, etiqueta, icono: Icono }) => {
        const activo = href === destinoActivo(ruta);
        return (
          <Link
            key={href}
            href={href}
            aria-current={activo ? "page" : undefined}
            aria-label={plegada ? etiqueta : undefined}
            title={plegada ? etiqueta : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              activo
                ? "bg-sidebar-accent text-white"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white",
              plegada && "justify-center px-2",
              orientacion === "vertical" &&
                activo &&
                "before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-brand-accent",
            )}
          >
            <Icono className="size-4" aria-hidden />
            <span
              className={cn(
                orientacion === "horizontal" && "max-sm:sr-only",
                plegada && "sr-only",
              )}
            >
              {etiqueta}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
