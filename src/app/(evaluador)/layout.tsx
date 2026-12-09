import { MarcoEvaluador } from "@/frontend/components/shared/marco-evaluador";

/** Marco de las pantallas del evaluador. */
export default function EvaluadorLayout({ children }: LayoutProps<"/">) {
  return <MarcoEvaluador>{children}</MarcoEvaluador>;
}
