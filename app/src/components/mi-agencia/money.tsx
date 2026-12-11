import { useSyncExternalStore } from "react";

/*
 * "Ocultar montos": un store chico fuera de React para que lo lean todos los
 * árboles (incluidas las tarjetas 3D, que se renderizan en otra raíz).
 */
let hidden = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setMoneyHidden(value: boolean) {
  hidden = value;
  for (const listener of listeners) listener();
}

export function useMoneyHidden() {
  return useSyncExternalStore(
    subscribe,
    () => hidden,
    () => false
  );
}

const formatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

export function formatNumber(value: number) {
  return formatter.format(Math.round(value));
}

export function maskDigits(text: string) {
  return text.replace(/[0-9]/g, "*");
}

interface MoneyProps {
  value: number;
  prefix?: string;
  sign?: boolean;
  className?: string;
}

/** Monto con formato de la app ($15.500.000). Respeta "Ocultar montos". */
export function Money({ value, prefix = "$", sign = false, className }: MoneyProps) {
  const isHidden = useMoneyHidden();
  const plus = sign && value > 0 ? "+ " : "";
  const text = `${plus}${prefix}${formatNumber(value)}`;
  return (
    <span className={["ma-money", className].filter(Boolean).join(" ")} data-hidden={isHidden || undefined}>
      {isHidden ? maskDigits(text) : text}
    </span>
  );
}
