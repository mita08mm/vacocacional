"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/frontend/components/ui/button";
import { MAX_BYTES_IMAGEN, TIPOS_IMAGEN } from "@/shared/pruebas/esquema";
import { cn } from "@/shared/utils/cn";

import { ImagenPrueba } from "../imagen-prueba";

/** Sube una imagen al servidor y devuelve su id. Lanza un Error con un mensaje legible. */
export async function subirImagen(archivo: Blob): Promise<string> {
  if (archivo.size > MAX_BYTES_IMAGEN) throw new Error("La imagen pesa más de 1 MB");
  if (!(TIPOS_IMAGEN as readonly string[]).includes(archivo.type)) {
    throw new Error("Usa una imagen PNG, JPG, WEBP o GIF");
  }
  const res = await fetch("/api/imagenes", {
    method: "POST",
    body: archivo,
    headers: { "Content-Type": archivo.type },
  });
  const json = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!res.ok || !json.id) throw new Error(json.error ?? "No se pudo subir la imagen");
  return json.id;
}

/** Imagen del portapapeles, si se pegó una. */
export function imagenPegada(e: React.ClipboardEvent): File | null {
  for (const item of e.clipboardData.items) {
    if (item.kind === "file" && item.type.startsWith("image/")) return item.getAsFile();
  }
  return null;
}

/** Hook: sube un archivo y avisa con un toast si falla. */
export function useSubirImagen(onSubida: (id: string) => void) {
  const [subiendo, setSubiendo] = useState(false);
  async function subir(archivo: Blob) {
    setSubiendo(true);
    try {
      onSubida(await subirImagen(archivo));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo subir la imagen");
    } finally {
      setSubiendo(false);
    }
  }
  return { subiendo, subir };
}

/**
 * Selector de imagen: botón para elegir un archivo (o pegarla con Ctrl+V sobre la
 * pregunta) y miniatura con botón para quitarla.
 */
export function ImagenCampo({
  id,
  etiqueta,
  onCambiar,
  tamano = "md",
}: {
  id: string | null;
  etiqueta: string;
  onCambiar: (id: string | null) => void;
  tamano?: "sm" | "md";
}) {
  const input = useRef<HTMLInputElement>(null);
  const { subiendo, subir } = useSubirImagen(onCambiar);

  if (id) {
    return (
      <span className="group/img relative inline-flex shrink-0">
        <ImagenPrueba
          id={id}
          alt={etiqueta}
          className={cn("border", tamano === "sm" ? "size-16" : "h-24 w-36")}
        />
        <button
          type="button"
          onClick={() => onCambiar(null)}
          aria-label={`Quitar ${etiqueta.toLowerCase()}`}
          title="Quitar imagen"
          className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-xs hover:border-destructive hover:text-destructive"
        >
          <X className="size-3" />
        </button>
      </span>
    );
  }

  return (
    <>
      <Button
        variant="ghost"
        size={tamano === "sm" ? "icon-sm" : "sm"}
        onClick={() => input.current?.click()}
        disabled={subiendo}
        aria-label={`Agregar ${etiqueta.toLowerCase()}`}
        title="Agregar imagen (también puedes pegarla con Ctrl+V)"
        className="text-muted-foreground"
      >
        {subiendo ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
        {tamano === "md" && "Imagen"}
      </Button>
      <input
        ref={input}
        type="file"
        accept={TIPOS_IMAGEN.join(",")}
        className="hidden"
        onChange={(e) => {
          const archivo = e.target.files?.[0];
          e.target.value = "";
          if (archivo) void subir(archivo);
        }}
      />
    </>
  );
}
