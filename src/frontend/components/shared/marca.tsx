import { cn } from "@/shared/utils/cn";

/** Monograma del Gabinete: azul institucional con el acento rojo UMSS. */
export function Monograma({
  className,
  fondo = "oscuro",
}: {
  className?: string;
  /** Sobre fondo oscuro (barra azul) el monograma es blanco; sobre fondo claro, azul. */
  fondo?: "oscuro" | "claro";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg text-sm font-bold tracking-tight",
        fondo === "oscuro" ? "bg-white text-primary" : "bg-primary text-white",
        className,
      )}
    >
      GP
      <span className="absolute inset-x-0 bottom-0 h-1 bg-brand-accent" />
    </span>
  );
}

export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Monograma />
      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={cn(
            "font-semibold text-white",
            compacta ? "truncate" : "text-[15px]",
          )}
        >
          Gabinete Psicopedagógico
        </span>
        {!compacta && (
          <span className="mt-0.5 text-xs text-sidebar-foreground">
            Ciencias de la Educación · UMSS
          </span>
        )}
      </span>
    </span>
  );
}
