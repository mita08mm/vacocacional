/**
 * Identificador para elementos nuevos del editor.
 * `crypto.randomUUID` solo existe en contextos seguros (https o localhost);
 * si la app se abre por http desde otra máquina de la red, se usa un respaldo.
 */
export function nuevaClave(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
