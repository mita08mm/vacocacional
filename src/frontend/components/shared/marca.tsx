import Image from "next/image";

import { cn } from "@/shared/utils/cn";

/** Logo del Programa de Psicopedagogía y Desarrollo Humano (al que pertenece el Gabinete). */
export function LogoPrograma({ className }: { className?: string }) {
  return (
    <Image
      src="/marca/programa-psicopedagogia.jpg"
      alt="Programa de Psicopedagogía y Desarrollo Humano"
      width={256}
      height={256}
      priority
      className={cn("size-10 shrink-0 rounded-full bg-white", className)}
    />
  );
}

/** Escudo de la Carrera de Ciencias de la Educación (FHCE – UMSS). */
export function EscudoCarrera({ className }: { className?: string }) {
  return (
    <Image
      src="/marca/carrera-ciencias-educacion.jpg"
      alt="Carrera de Ciencias de la Educación, FHCE – UMSS"
      width={256}
      height={256}
      className={cn("size-10 shrink-0 rounded-full", className)}
    />
  );
}

/** Marca para la barra azul del evaluador. */
export function Marca({
  compacta = false,
  soloLogo = false,
}: {
  compacta?: boolean;
  soloLogo?: boolean;
}) {
  if (soloLogo) return <LogoPrograma className="size-10 ring-2 ring-white/80" />;
  return (
    <span className="flex min-w-0 items-center gap-3">
      <LogoPrograma
        className={cn("ring-2 ring-white/80", compacta ? "size-9" : "size-11")}
      />
      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={cn(
            "font-semibold text-white",
            compacta ? "truncate" : "text-sm",
          )}
        >
          Gabinete Psicopedagógico
        </span>
        {!compacta && (
          <span className="mt-0.5 text-[11px] text-sidebar-foreground">
            Psicopedagogía y Desarrollo Humano
          </span>
        )}
      </span>
    </span>
  );
}

/** Pie de la barra lateral con el escudo de la carrera. */
export function PieCarrera({ soloEscudo = false }: { soloEscudo?: boolean }) {
  if (soloEscudo) return <EscudoCarrera className="size-9 ring-1 ring-white/25" />;
  return (
    <div className="flex items-center gap-3 border-t border-sidebar-border pt-4">
      <EscudoCarrera className="size-9 ring-1 ring-white/25" />
      <span className="flex min-w-0 flex-col text-[11px] leading-snug text-sidebar-foreground">
        <span className="text-xs font-medium text-white">Ciencias de la Educación</span>
        FHCE · UMSS
      </span>
    </div>
  );
}
