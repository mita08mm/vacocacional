import { useId } from "react";

import { Label } from "@/frontend/components/ui/label";
import { cn } from "@/shared/utils/cn";

/** Etiqueta + control + ayuda opcional. El control recibe el id por render prop. */
export function Campo({
  etiqueta,
  ayuda,
  className,
  children,
}: {
  etiqueta: string;
  ayuda?: React.ReactNode;
  className?: string;
  children: (id: string) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{etiqueta}</Label>
      {children(id)}
      {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
    </div>
  );
}

/** Select nativo con el estilo de los inputs (accesible y rápido con listas largas). */
export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "select-nativo h-9 w-full min-w-0 cursor-pointer rounded-lg border border-input bg-card pl-3 text-base shadow-xs outline-none hover:border-umss-blue-200 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

/** Tarjeta del editor con título, descripción y acciones opcionales. */
export function Panel({
  titulo,
  descripcion,
  acciones,
  children,
  className,
}: {
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card shadow-card", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="min-w-0">
          <h2 className="font-semibold">{titulo}</h2>
          {descripcion && (
            <p className="mt-0.5 text-sm text-muted-foreground">{descripcion}</p>
          )}
        </div>
        {acciones && <div className="flex flex-wrap items-center gap-1">{acciones}</div>}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Convierte el texto de un input numérico en entero o null si está vacío. */
export function enteroONull(valor: string): number | null {
  if (valor.trim() === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? Math.round(n) : null;
}
