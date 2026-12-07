export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando">
      <div className="h-4 w-32 animate-pulse rounded-md bg-muted" />
      <div className="h-28 animate-pulse rounded-xl border bg-card shadow-card" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="h-96 animate-pulse rounded-xl border bg-card shadow-card" />
        <div className="h-56 animate-pulse rounded-xl border bg-card shadow-card" />
      </div>
    </div>
  );
}
