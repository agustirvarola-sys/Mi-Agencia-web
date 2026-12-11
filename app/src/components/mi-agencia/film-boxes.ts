/**
 * Posición de los tres boxes en el último frame del film (vista cenital),
 * en fracciones del frame 16:9 (x, y, ancho, alto). Medidas sobre el frame
 * final real del video (public/assets/world/final-frame.jpg), detectando las
 * líneas doradas del piso.
 * Orden: hatchback (arriba), sedán (medio), pickup (abajo).
 */
export const FINAL_BOXES = [
  { x: 0.2949, y: 0.0299, w: 0.3934, h: 0.2604 },
  { x: 0.2949, y: 0.3188, w: 0.3934, h: 0.2625 },
  { x: 0.2949, y: 0.6104, w: 0.3934, h: 0.2944 },
] as const;

/**
 * Donde terminan los tres autos en el último frame del video de la transición
 * (fracciones del frame 16:9). Medidas sobre el video generado; el código
 * los lleva hasta las miniaturas reales del inventario.
 */
export const JOURNEY_VIDEO_END = [
  { h: 0.0796, w: 0.1036, x: 0.2422, y: 0.3806 },
  { h: 0.0796, w: 0.1036, x: 0.2422, y: 0.5213 },
  { h: 0.0796, w: 0.1036, x: 0.2422, y: 0.662 },
] as const;
