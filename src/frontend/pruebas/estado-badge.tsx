import { ETIQUETA_ESTADO, type EstadoPrueba } from "@/shared/pruebas/esquema";
import { cn } from "@/shared/utils/cn";

const ESTILO: Record<EstadoPrueba, { caja: string; punto: string }> = {
  publicada: { caja: "bg-success-soft text-success", punto: "bg-success" },
  borrador: { caja: "bg-warning-soft text-warning", punto: "bg-warning" },
  archivada: { caja: "bg-muted text-muted-foreground", punto: "bg-muted-foreground/60" },
};

export function EstadoBadge({
  estado,
  className,
}: {
  estado: EstadoPrueba;
  className?: string;
}) {
  const estilo = ESTILO[estado];
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
        estilo.caja,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", estilo.punto)} aria-hidden />
      {ETIQUETA_ESTADO[estado]}
    </span>
  );
}
