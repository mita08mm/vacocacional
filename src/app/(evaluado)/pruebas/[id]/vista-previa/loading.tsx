export default function Loading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Cargando">
      <div className="h-10 animate-pulse rounded-lg bg-umss-blue-50" />
      <div className="h-72 animate-pulse rounded-2xl border bg-card shadow-card" />
    </div>
  );
}
