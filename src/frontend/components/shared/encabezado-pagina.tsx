import { cn } from "@/shared/utils/cn";

/** Título de página con antetítulo, descripción y acciones a la derecha. */
export function EncabezadoPagina({
  antetitulo,
  titulo,
  descripcion,
  acciones,
  className,
}: {
  antetitulo?: React.ReactNode;
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-x-6 gap-y-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        {antetitulo && (
          <div className="text-xs font-semibold tracking-wider text-primary uppercase">
            {antetitulo}
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
          {titulo}
        </h1>
        {descripcion && (
          <div className="max-w-2xl text-sm text-muted-foreground">{descripcion}</div>
        )}
      </div>
      {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
    </div>
  );
}
