import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import { obtenerPrueba } from "@/backend/modules/pruebas/pruebas.service";
import { EditorPrueba } from "@/frontend/pruebas/editor/editor-prueba";

export const metadata: Metadata = { title: "Editar prueba" };

export default async function EditarPruebaPage({
  params,
}: PageProps<"/pruebas/[id]/editar">) {
  await connection();
  const { id } = await params;
  const prueba = await obtenerPrueba(id);
  if (!prueba) notFound();
  // Una prueba archivada se restaura antes de editarla.
  if (prueba.estado === "archivada") redirect(`/pruebas/${id}`);

  return (
    <EditorPrueba
      key={prueba.updatedAt.toISOString()}
      id={prueba.id}
      estado={prueba.estado}
      inicial={prueba.datos}
    />
  );
}
