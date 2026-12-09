"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronsLeft, ShieldAlert } from "lucide-react";

import { Marca, PieCarrera } from "@/frontend/components/shared/marca";
import { Navegacion } from "@/frontend/components/shared/navegacion";
import { cn } from "@/shared/utils/cn";

const CLAVE = "barra-lateral-plegada";
const EVENTO = "barra-lateral";

function suscribir(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener("storage", aviso);
  return () => {
    window.removeEventListener(EVENTO, aviso);
    window.removeEventListener("storage", aviso);
  };
}

function alternar() {
  const plegada = localStorage.getItem(CLAVE) === "1";
  localStorage.setItem(CLAVE, plegada ? "0" : "1");
  window.dispatchEvent(new Event(EVENTO));
}

/**
 * Marco de las pantallas del evaluador: barra lateral plegable en escritorio
 * (se recuerda en el navegador; ⌘/Ctrl + B la alterna) y barra superior en móvil.
 */
function usePlegada() {
  return useSyncExternalStore(
    suscribir,
    () => localStorage.getItem(CLAVE) === "1",
    () => false,
  );
}

/** Asa en el borde de la barra lateral: la pliega o la expande. */
function BotonPlegar({ plegada }: { plegada: boolean }) {
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={plegada ? "Expandir menú lateral" : "Plegar menú lateral"}
      aria-expanded={!plegada}
      title={`${plegada ? "Expandir" : "Plegar"} menú · ⌘/Ctrl + B`}
      className="absolute top-9 -right-3.5 z-10 flex size-7 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-card transition-[color,border-color,transform] outline-none hover:scale-110 hover:border-umss-blue-200 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:scale-100"
    >
      <ChevronsLeft
        className={cn(
          "size-4 transition-transform duration-300 motion-reduce:transition-none",
          plegada && "rotate-180",
        )}
        aria-hidden
      />
    </button>
  );
}

export function MarcoEvaluador({ children }: { children: React.ReactNode }) {
  const plegada = usePlegada();

  useEffect(() => {
    const atajo = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        alternar();
      }
    };
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, []);

  return (
    <div
      data-plegada={plegada || undefined}
      className="min-h-dvh transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:data-plegada:grid-cols-[4.5rem_minmax(0,1fr)]"
    >
      <aside className="sticky top-0 z-30 hidden h-dvh bg-sidebar lg:block">
        <BotonPlegar plegada={plegada} />
        <div
          className={cn(
            "flex h-full flex-col gap-7 overflow-hidden py-5",
            plegada ? "items-center px-3" : "px-4",
          )}
        >
          <div className={cn("flex items-center gap-2", plegada && "flex-col")}>
            <Link
              href="/pruebas"
              className="min-w-0 flex-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              aria-label={plegada ? "Gabinete Psicopedagógico, inicio" : undefined}
            >
              <Marca soloLogo={plegada} />
            </Link>
          </div>

          <div className={cn("flex flex-col gap-2", plegada && "w-full")}>
            <p
              className={cn(
                "px-3 text-[11px] font-semibold tracking-wider text-sidebar-foreground/70 uppercase",
                plegada && "sr-only",
              )}
            >
              Evaluación
            </p>
            <Navegacion orientacion="vertical" plegada={plegada} />
          </div>

          <div className={cn("mt-auto flex flex-col gap-3", plegada && "items-center")}>
            <PieCarrera soloEscudo={plegada} />
            {!plegada && (
              <p className="flex items-center gap-1.5 px-1 text-[11px] text-sidebar-foreground/70">
                <ShieldAlert className="size-3 shrink-0" aria-hidden />
                Uso local, sin inicio de sesión
              </p>
            )}
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 bg-sidebar px-4 lg:hidden">
        <Link href="/pruebas" className="min-w-0">
          <Marca compacta />
        </Link>
        <Navegacion orientacion="horizontal" />
      </header>

      <div className="mx-auto w-full max-w-[100rem] min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </div>
    </div>
  );
}
