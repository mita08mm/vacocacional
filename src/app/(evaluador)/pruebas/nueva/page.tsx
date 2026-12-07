import type { Metadata } from "next";

import { EditorPrueba } from "@/frontend/pruebas/editor/editor-prueba";
import { pruebaVacia } from "@/shared/pruebas/plantillas";

export const metadata: Metadata = { title: "Nueva prueba" };

export default function NuevaPruebaPage() {
  return <EditorPrueba id={null} inicial={pruebaVacia()} />;
}
