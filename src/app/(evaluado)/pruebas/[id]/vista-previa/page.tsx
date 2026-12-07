import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { obtenerPrueba } from "@/backend/modules/pruebas/pruebas.service";
import { VistaPrevia } from "@/frontend/pruebas/vista-previa";

export const metadata: Metadata = { title: "Vista previa" };

export default async function VistaPreviaPage({
  params,
}: PageProps<"/pruebas/[id]/vista-previa">) {
  await connection();
  const { id } = await params;
  const prueba = await obtenerPrueba(id);
  if (!prueba) notFound();

  return <VistaPrevia id={prueba.id} prueba={prueba.datos} />;
}
