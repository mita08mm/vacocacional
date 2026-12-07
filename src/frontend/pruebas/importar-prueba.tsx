"use client";

import { useRef, useTransition } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";

import { importarPruebaAction } from "@/backend/actions/pruebas.actions";
import { Button } from "@/frontend/components/ui/button";

/** Importa un archivo .json exportado desde la plataforma; se crea como borrador. */
export function ImportarPrueba() {
  const input = useRef<HTMLInputElement>(null);
  const [pendiente, startTransition] = useTransition();

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    startTransition(async () => {
      let contenido: unknown;
      try {
        contenido = JSON.parse(await archivo.text());
      } catch {
        toast.error("El archivo no es un JSON válido");
        return;
      }
      const r = await importarPruebaAction(contenido);
      if (r && !r.ok) {
        toast.error("No se pudo importar la prueba", {
          description: r.errores.join(" · "),
        });
      }
    });
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={alElegir}
      />
      <Button
        variant="outline"
        disabled={pendiente}
        onClick={() => input.current?.click()}
      >
        <Upload data-icon="inline-start" />
        {pendiente ? "Importando…" : "Importar"}
      </Button>
    </>
  );
}
