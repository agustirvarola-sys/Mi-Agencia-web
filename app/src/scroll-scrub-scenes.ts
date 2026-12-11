/**
 * Film de Mi Agencia.
 *
 * El film es UNA sola toma continua (public/assets/world/film.mp4, escritorio, y
 * film-mobile.mp4, celular), desde que se prenden las luces hasta la vista
 * cenital de los tres boxes. Ya no avanza con el scroll: se reproduce entero
 * apenas el visitante scrollea un poco, y lo sigue el video de la transición
 * (journey.mp4), que arranca de ese mismo último frame.
 *
 * Acá viven el texto de la portada y los colores del film.
 */

export const scrollScrubTheme = {
  accent: "#FFC53D",
  background: "#050505",
  ink: "#F5F2EE",
  muted: "#A19E9A",
} as const;

/** Texto de la portada (lo único escrito sobre el film). */
export const HERO_COPY = {
  body: "Stock, ventas, gastos y clientes, sin cuadernos ni planillas.",
  title: "Tu agencia, en un solo lugar.",
} as const;

/** Último frame exacto del film (vista cenital); también la imagen de la versión estática. */
export const FILM_FINAL_FRAME = "/assets/world/final-frame.jpg";
