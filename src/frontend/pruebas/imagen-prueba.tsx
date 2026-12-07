import Image from "next/image";

import { cn } from "@/shared/utils/cn";

/**
 * Imagen de una pregunta u opción, servida por /api/imagenes/[id].
 * El contenedor fija el tamaño; la imagen se ajusta sin deformarse.
 */
export function ImagenPrueba({
  id,
  alt,
  className,
}: {
  id: string;
  alt: string;
  className?: string;
}) {
  return (
    <span className={cn("relative block overflow-hidden rounded-md bg-white", className)}>
      <Image
        src={`/api/imagenes/${id}`}
        alt={alt}
        fill
        unoptimized
        sizes="(max-width: 640px) 100vw, 24rem"
        className="object-contain"
      />
    </span>
  );
}
