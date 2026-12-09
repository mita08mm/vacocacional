"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  Copy,
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";

import {
  cambiarEstadoAction,
  duplicarPruebaAction,
  eliminarPruebaAction,
  type ResultadoAccion,
} from "@/backend/actions/pruebas.actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/frontend/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/frontend/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/frontend/components/ui/dropdown-menu";
import type { EstadoPrueba } from "@/shared/pruebas/esquema";

type Confirmacion = {
  titulo: string;
  descripcion: string;
  confirmar: string;
  destructivo?: boolean;
  accion: () => void;
};

/**
 * Acciones de la ficha de una prueba: la principal según el estado, las frecuentes
 * a la vista y el resto en un menú.
 */
export function AccionesPrueba({ id, estado }: { id: string; estado: EstadoPrueba }) {
  const [pendiente, startTransition] = useTransition();
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);

  function ejecutar(accion: () => Promise<ResultadoAccion>, exito?: string) {
    startTransition(async () => {
      const r = await accion();
      // Las acciones que redirigen no devuelven nada.
      if (!r) return;
      if (r.ok) {
        if (exito) toast.success(exito);
      } else {
        toast.error(r.errores[0], {
          description: r.errores.length > 1 ? r.errores.slice(1).join(" · ") : undefined,
        });
      }
    });
  }

  const publicar = () =>
    ejecutar(() => cambiarEstadoAction(id, "publicada"), "Prueba publicada");
  const restaurar = () =>
    ejecutar(
      () => cambiarEstadoAction(id, "borrador"),
      "Prueba restaurada como borrador",
    );
  const editar = (principal: boolean) => (
    <Link
      href={`/pruebas/${id}/editar`}
      className={buttonVariants({ variant: principal ? "default" : "outline" })}
    >
      <Pencil data-icon="inline-start" />
      Editar
    </Link>
  );

  return (
    <div className="flex flex-wrap items-center gap-2 xl:shrink-0 xl:flex-nowrap">
      {estado === "borrador" && (
        <>
          <Button disabled={pendiente} onClick={publicar}>
            <Send data-icon="inline-start" />
            Publicar
          </Button>
          {editar(false)}
        </>
      )}
      {estado === "publicada" && editar(true)}
      {estado === "archivada" && (
        <Button disabled={pendiente} onClick={restaurar}>
          <ArchiveRestore data-icon="inline-start" />
          Restaurar
        </Button>
      )}

      <Link
        href={`/pruebas/${id}/vista-previa`}
        className={buttonVariants({ variant: "outline" })}
      >
        <Eye data-icon="inline-start" />
        Vista previa
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              disabled={pendiente}
              aria-label="Más acciones"
            />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem
            className="py-1.5"
            onClick={() => ejecutar(() => duplicarPruebaAction(id))}
          >
            <Copy /> Duplicar
          </DropdownMenuItem>
          <DropdownMenuItem
            className="py-1.5"
            render={<a href={`/api/pruebas/${id}/exportar`} download />}
          >
            <Download /> Exportar (.json)
          </DropdownMenuItem>

          {estado === "publicada" && (
            <DropdownMenuItem
              className="py-1.5"
              onClick={() =>
                ejecutar(
                  () => cambiarEstadoAction(id, "borrador"),
                  "La prueba volvió a borrador",
                )
              }
            >
              <Undo2 /> Volver a borrador
            </DropdownMenuItem>
          )}

          {estado !== "archivada" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="py-1.5"
                onClick={() =>
                  setConfirmacion({
                    titulo: "¿Archivar esta prueba?",
                    descripcion:
                      "Dejará de aparecer en la lista de pruebas activas. No se borra nada y puedes restaurarla cuando quieras.",
                    confirmar: "Archivar",
                    accion: () =>
                      ejecutar(
                        () => cambiarEstadoAction(id, "archivada"),
                        "Prueba archivada",
                      ),
                  })
                }
              >
                <Archive /> Archivar
              </DropdownMenuItem>
            </>
          )}
          {estado === "borrador" && (
            <DropdownMenuItem
              variant="destructive"
              className="py-1.5"
              onClick={() =>
                setConfirmacion({
                  titulo: "¿Eliminar este borrador?",
                  descripcion:
                    "Se borrarán la prueba, sus escalas, secciones y preguntas. Esta acción no se puede deshacer.",
                  confirmar: "Eliminar",
                  destructivo: true,
                  accion: () => ejecutar(() => eliminarPruebaAction(id)),
                })
              }
            >
              <Trash2 /> Eliminar
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={confirmacion !== null}
        onOpenChange={(abierto) => !abierto && setConfirmacion(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmacion?.titulo}</AlertDialogTitle>
            <AlertDialogDescription>{confirmacion?.descripcion}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant={confirmacion?.destructivo ? "destructive" : "default"}
              onClick={() => {
                confirmacion?.accion();
                setConfirmacion(null);
              }}
            >
              {confirmacion?.confirmar}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
