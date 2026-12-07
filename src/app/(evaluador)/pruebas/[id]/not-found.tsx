import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { buttonVariants } from "@/frontend/components/ui/button";

export default function PruebaNoEncontrada() {
  return (
    <main className="flex flex-col items-center gap-4 rounded-xl border bg-card px-6 py-16 text-center shadow-card">
      <span className="flex size-12 items-center justify-center rounded-full bg-umss-blue-50 text-primary">
        <FileQuestion className="size-5" aria-hidden />
      </span>
      <div>
        <h1 className="text-lg font-semibold">La prueba no existe</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Puede que haya sido eliminada o que el enlace esté mal.
        </p>
      </div>
      <Link href="/pruebas" className={buttonVariants({ variant: "outline" })}>
        Volver al banco de pruebas
      </Link>
    </main>
  );
}
