import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { Marca, PieCarrera } from "@/frontend/components/shared/marca";
import { Navegacion } from "@/frontend/components/shared/navegacion";

/** Marco de las pantallas del evaluador: barra lateral en escritorio, barra superior en móvil. */
export default function EvaluadorLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 bg-sidebar px-5 py-6 lg:flex">
        <Link
          href="/pruebas"
          className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <Marca />
        </Link>
        <div className="flex flex-col gap-2">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-sidebar-foreground/70 uppercase">
            Evaluación
          </p>
          <Navegacion orientacion="vertical" />
        </div>
        <div className="mt-auto flex flex-col gap-4">
          <p className="flex gap-2 rounded-lg border border-sidebar-border px-3 py-2.5 text-xs leading-relaxed text-sidebar-foreground">
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Uso local, sin inicio de sesión.
          </p>
          <PieCarrera />
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 bg-sidebar px-4 lg:hidden">
        <Link href="/pruebas" className="min-w-0">
          <Marca compacta />
        </Link>
        <Navegacion orientacion="horizontal" />
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </div>
    </div>
  );
}
