"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, type LucideIcon } from "lucide-react";

import { cn } from "@/shared/utils/cn";

type Destino = { href: string; etiqueta: string; icono: LucideIcon };

// Solo los módulos que ya existen; se agregan a medida que se construyan.
const DESTINOS: Destino[] = [
  { href: "/pruebas", etiqueta: "Banco de pruebas", icono: ClipboardList },
];

type Orientacion = "vertical" | "horizontal";

export function Navegacion({ orientacion }: { orientacion: Orientacion }) {
  // La ruta actual es dato de la URL: se resuelve dentro de Suspense para no
  // bloquear la navegación; mientras tanto se muestra el menú sin marcar.
  return (
    <Suspense fallback={<Enlaces orientacion={orientacion} ruta={null} />}>
      <EnlacesConRuta orientacion={orientacion} />
    </Suspense>
  );
}

function EnlacesConRuta({ orientacion }: { orientacion: Orientacion }) {
  return <Enlaces orientacion={orientacion} ruta={usePathname()} />;
}

function Enlaces({
  orientacion,
  ruta,
}: {
  orientacion: Orientacion;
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
        const activo = ruta !== null && (ruta === href || ruta.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              activo
                ? "bg-sidebar-accent text-white"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white",
              orientacion === "vertical" &&
                activo &&
                "before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-brand-accent",
            )}
          >
            <Icono className="size-4" aria-hidden />
            <span className={cn(orientacion === "horizontal" && "max-sm:sr-only")}>
              {etiqueta}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
