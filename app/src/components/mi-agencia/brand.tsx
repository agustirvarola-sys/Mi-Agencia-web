import type { SVGProps } from "react";

/** Ícono de Mi Agencia: auto dentro del garage, en amarillo, sobre un cuadrado negro redondeado. */
export function LogoMark({ size = 40, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      height={size}
      viewBox="0 0 64 64"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect fill="#0B0B0B" height="62" rx="15" stroke="#2A2A2A" strokeWidth="1.5" width="62" x="1" y="1" />
      <g fill="none" stroke="#FFC53D" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2">
        <path d="M13.5 27.5 32 15.5l18.5 12" />
        <path d="M17.5 26v22.5M46.5 26v22.5" />
        <path d="M24 29.5h16" />
        <path d="M22.5 48.5V42l3-6.5h13l3 6.5v6.5" />
        <path d="M22.5 44h19" />
      </g>
      <circle cx="27" cy="44" fill="#FFC53D" r="1.6" />
      <circle cx="37" cy="44" fill="#FFC53D" r="1.6" />
    </svg>
  );
}

/** Wordmark: "Mi" en blanco + "Agencia" en amarillo. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={["ma-wordmark", className].filter(Boolean).join(" ")}>
      <span className="ma-wordmark__mi">Mi</span> <span className="ma-wordmark__agencia">Agencia</span>
    </span>
  );
}

export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span className={["ma-logo", className].filter(Boolean).join(" ")}>
      <LogoMark size={size} />
      <Wordmark />
    </span>
  );
}

/* Íconos lineales de los vehículos de cada plan. */
const vehicleStroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.6,
};

export function VehicleIcon({ kind, className }: { kind: "hatchback" | "sedan" | "pickup"; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 64 32" xmlns="http://www.w3.org/2000/svg">
      <g {...vehicleStroke}>
        {kind === "hatchback" ? (
          <>
            <path d="M11.5 23H7.5a1.5 1.5 0 0 1-1.5-1.5v-3.2c0-1.3.9-2.4 2.2-2.7L16 14l6-5.2a3 3 0 0 1 2-.8h12.6a3 3 0 0 1 2.3 1.1L44 15l8.4 1.5A3 3 0 0 1 55 19.5v2A1.5 1.5 0 0 1 53.5 23h-2" />
            <path d="M21 23h21.5" />
            <path d="M23.5 14 27 10.5h9.5l3 3.5z" />
            <circle cx="16.5" cy="23" r="4.2" />
            <circle cx="47" cy="23" r="4.2" />
          </>
        ) : null}
        {kind === "sedan" ? (
          <>
            <path d="M10 23H5.5A1.5 1.5 0 0 1 4 21.5v-2.4c0-1.3.9-2.4 2.2-2.6l8.6-1.6 6.6-5.4a3 3 0 0 1 1.9-.7h12.4a3 3 0 0 1 2 .8l5.8 5 10.3 1.6a3 3 0 0 1 2.6 3v2.3a1.5 1.5 0 0 1-1.5 1.5H55" />
            <path d="M20.5 23h24" />
            <path d="M22.5 14.6 26.2 11h10.6l4.1 3.6z" />
            <circle cx="15.5" cy="23" r="4.2" />
            <circle cx="49.5" cy="23" r="4.2" />
          </>
        ) : null}
        {kind === "pickup" ? (
          <>
            <path d="M9.5 23H5.5A1.5 1.5 0 0 1 4 21.5v-4c0-1 .7-1.9 1.7-2.1l8.3-1.6 5.4-5.9a2.5 2.5 0 0 1 1.8-.8h9.3a2 2 0 0 1 2 2V15h26a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 58.5 23H55" />
            <path d="M20 23h25.5" />
            <path d="M18.5 14 22 10h7.5v4z" />
            <path d="M32.5 15v8" />
            <circle cx="15" cy="23" r="4.2" />
            <circle cx="50.5" cy="23" r="4.2" />
          </>
        ) : null}
      </g>
    </svg>
  );
}
