export default function Loading() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Cargando">
      <div className="flex flex-col gap-2">
        <div className="h-3 w-20 animate-pulse rounded bg-umss-blue-100" />
        <div className="h-8 w-60 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-80 animate-pulse rounded-xl border bg-card shadow-card" />
    </div>
  );
}
