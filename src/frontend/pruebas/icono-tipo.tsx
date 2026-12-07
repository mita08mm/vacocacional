import {
  Brain,
  ClipboardList,
  Compass,
  NotebookPen,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import type { TipoPrueba } from "@/shared/pruebas/esquema";
import { cn } from "@/shared/utils/cn";

const ICONO: Record<TipoPrueba, LucideIcon> = {
  intereses: Compass,
  aptitudes: Brain,
  personalidad: UserRound,
  complementario: NotebookPen,
  otro: ClipboardList,
};

/** Recuadro con el ícono del tipo de prueba (intereses, aptitudes…). */
export function IconoTipo({ tipo, className }: { tipo: TipoPrueba; className?: string }) {
  const Icono = ICONO[tipo];
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-umss-blue-50 text-primary",
        className,
      )}
    >
      <Icono className="size-[18px]" />
    </span>
  );
}
