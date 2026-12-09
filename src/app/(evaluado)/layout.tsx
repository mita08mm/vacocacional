import { EscudoCarrera, LogoPrograma } from "@/frontend/components/shared/marca";

/** Marco de las pantallas que ve el evaluado: sin menú, centrado en la prueba. */
export default function EvaluadoLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-3 px-4">
          <LogoPrograma className="size-9" />
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="text-sm font-semibold text-primary">
              Gabinete Psicopedagógico
            </span>
            <span className="text-[11px] text-muted-foreground">
              Ciencias de la Educación · UMSS
            </span>
          </div>
          <EscudoCarrera className="size-9" />
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
        {children}
      </div>
    </div>
  );
}
