import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

import { FILM_FINAL_FRAME, HERO_COPY, scrollScrubTheme } from "@/scroll-scrub-scenes";
import { AppWindow } from "./app-window";
import { HeroActions } from "./chapter-extras";
import { CARS, TOUR } from "./demo-data";
import type { ScreenId } from "./demo-data";
import { FINAL_BOXES, JOURNEY_VIDEO_END } from "./film-boxes";
import { Money, formatNumber } from "./money";
import { isProgrammaticScroll, jumpScroll, lockScroll, unlockScroll } from "./scroll-control";

/* Film completo (desde que se prenden las luces hasta los tres boxes), para reproducir. */
const FILM_VIDEO = "/assets/world/film.mp4";
const FILM_VIDEO_MOBILE = "/assets/world/film-mobile.mp4";
const FILM_POSTER = "/assets/world/film-poster.jpg";
const FILM_POSTER_MOBILE = "/assets/world/film-mobile-poster.jpg";
/* Al entrar, las luces terminan de prenderse y la portada queda quieta en este segundo. */
const FILM_REST = 1;
const FILM_WAIT_MS = 6000;
const FILM_STALL_MS = 8000;

/* Video de la transición: arranca en el último frame del film (los tres boxes)
   y termina con los tres autos chicos, en columna, donde van las miniaturas. */
const JOURNEY_VIDEO = "/assets/world/journey.mp4";
const JOURNEY_VIDEO_MOBILE = "/assets/world/journey-mobile.mp4";
const VIDEO_RATE = 1.15;
const VIDEO_WAIT_MS = 2500;
const REVERSE_SPEED = 2.2;
const VIDEO_REVERSE_SPEED = 2.6;
/* El primer frame del video sale apenas más chico que el último del film: arranca
   corregido para calzar exacto y la corrección se suelta mientras corre. */
const VIDEO_ALIGN = { sx: 1.0144, sy: 1.0312, tx: 0.002, ty: 0.0008 };

const hero = HERO_COPY;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const range = (value: number, start: number, end: number) => clamp((value - start) / (end - start));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Curva tipo CSS cubic-bezier, resuelta por bisección (estable en los extremos). */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const axis = (a: number, b: number, t: number) => {
    const u = 1 - t;
    return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
  };
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 22; i += 1) {
      t = (lo + hi) / 2;
      if (axis(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return axis(y1, y2, t);
  };
}

const settleEase = bezier(0.45, 0, 0.15, 1);
const glideEase = bezier(0.65, 0, 0.18, 1);

/*
 * Toda la apertura es una sola animación que arranca con un toque de scroll:
 *  1. el texto de la portada se va y corre el film completo;
 *  2. el video de la transición: los boxes se apagan y los autos quedan en columna;
 *  3. (ms desde que termina el video) cada auto se apoya en su miniatura, la app se
 *     arma alrededor, las filas se despliegan con los precios, pausa en la foto del
 *     inventario y la ventana se acomoda en "Recorré la app".
 * Al volver para arriba se deshace el paso 3, el video va para atrás y un fundido
 * corto devuelve la portada.
 */
const TOTAL = 2750;
const ROW_START = 380;
const ROW_STAGGER = 110;
/* El auto desaparece (queda la miniatura real) un poco después de que la fila empieza a abrirse. */
const ROW_LEAD = 200;
const rowReveal = (index: number) => ROW_START + index * ROW_STAGGER;
const tileHide = (index: number) => rowReveal(index) + ROW_LEAD;

const T = {
  app: [60, 560],
  bezel: [200, 760],
  drift: [0, 1900],
  filters: [380, 780],
  glide: [1900, 2700],
  header: [260, 660],
  sceneOut: [1900, 2400],
  settle: [0, 560],
  shade: [0, 240],
  sideItems: 200,
  sidebar: [160, 620],
  status: [440, 820],
  tabs: [320, 720],
  titlebar: [120, 520],
  tour: [2100, 2750],
} as const;

/* Texto de la portada al arrancar y fundido de vuelta a la portada (ms). */
const HERO_OUT = 650;
const REWIND = { down: [0, 320], heroIn: [420, 1050], total: 1100, up: [360, 900] } as const;

/* Posiciones del recorrido pinneado (0..1). */
const P = {
  landed: 0.97,
  reverse: 0.9,
  trigger: 0.03,
} as const;

const DRIFT_FROM = 0.985;

type ThemeStyle = CSSProperties & Record<`--${string}`, string>;

const themeStyle: ThemeStyle = {
  "--ss-accent": scrollScrubTheme.accent,
  "--ss-bg": scrollScrubTheme.background,
  "--ss-ink": scrollScrubTheme.ink,
  "--ss-muted": scrollScrubTheme.muted,
};

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const emptyRect = (): Rect => ({ h: 0, w: 0, x: 0, y: 0 });

interface RowTarget {
  row: Rect;
  thumb: Rect;
  rowRadius: number;
  thumbRadius: number;
  /** La fila queda fuera de la parte visible de la lista (celular): el auto entra y se pierde. */
  hidden: boolean;
}

interface RowBound {
  row: HTMLElement;
  texts: HTMLElement[];
  money: HTMLElement | null;
  button: HTMLElement | null;
  priceNode: Text | null;
}

interface Bound {
  titlebar: HTMLElement | null;
  sidebar: HTMLElement | null;
  sideItems: HTMLElement[];
  pieces: { el: HTMLElement; span: readonly [number, number] }[];
  rows: RowBound[];
}

type Mode =
  | "idle"
  | "prepare-forward"
  | "film-wait"
  | "film"
  | "video-wait"
  | "video"
  | "forward"
  | "prepare-reverse"
  | "reverse"
  | "video-reverse"
  | "rewind";

function tourIdFor(screen: ScreenId): ScreenId | null {
  return TOUR.some((item) => item.id === screen) ? screen : null;
}

/** Opacidad + desplazamiento; en 1 limpia los estilos para dejar el estado natural. */
function fade(el: HTMLElement | null, k: number, dx = 0, dy = 0) {
  if (!el) return;
  if (k >= 1) {
    el.style.opacity = "";
    el.style.transform = "";
    return;
  }
  el.style.opacity = String(k);
  el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
}

export function InventoryJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLVideoElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const tourRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const bezelRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>(CARS.map(() => null));
  const screenRef = useRef<ScreenId>("inventario");
  const remeasureRef = useRef<(() => void) | null>(null);

  const [screen, setScreen] = useState<ScreenId>("inventario");
  const [carIndex, setCarIndex] = useState(1);
  const baseId = useId().replace(/:/g, "");
  const panelId = `${baseId}-panel`;

  useEffect(() => {
    screenRef.current = screen;
    if (screen === "inventario") {
      // Las filas reales recién existen ahora: volvemos a medir sus posiciones.
      const id = window.requestAnimationFrame(() => remeasureRef.current?.());
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [screen]);

  const navigate = useCallback((id: ScreenId) => {
    setScreen(id);
  }, []);

  const openCar = useCallback((index: number) => {
    setCarIndex(index);
    setScreen("ficha");
  }, []);

  // Mantener visible la pestaña activa en celular (scroll horizontal de la lista).
  useEffect(() => {
    const list = tablistRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) return;
    const active = list.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!active) return;
    list.scrollTo({ behavior: "smooth", left: active.offsetLeft - (list.clientWidth - active.clientWidth) / 2 });
  }, [screen]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const heroEl = heroRef.current;
    const scene = sceneRef.current;
    const frame = frameRef.current;
    const film = filmRef.current;
    const video = videoRef.current;
    const shade = shadeRef.current;
    const slot = slotRef.current;
    const win = windowRef.current;
    const bezel = bezelRef.current;
    const app = appRef.current;
    const tour = tourRef.current;
    if (
      !section ||
      !stage ||
      !heroEl ||
      !scene ||
      !frame ||
      !film ||
      !video ||
      !shade ||
      !slot ||
      !win ||
      !bezel ||
      !app ||
      !tour
    ) {
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    section.dataset.armed = "true";
    const root = document.documentElement;
    const small = window.matchMedia("(max-width: 860px)").matches;

    let destroyed = false;
    let raf = 0;
    let last = 0;
    let top = 0;
    let travel = 1;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let s0 = 1;
    let mode: Mode = "idle";
    let atEnd = false;
    let clock = 0;
    let heroClock = 0;
    let waited = 0;
    let prepareFrames = 0;
    let userActive = false;
    let videoRequested = false;
    let introDone = false;
    let filmLastTime = -1;
    let filmStill = 0;
    let rewindSwitched = false;
    const onInput = () => {
      userActive = true;
    };
    const slotBox: Rect = { h: 1, w: 1, x: 0, y: 0 };
    const starts: Rect[] = CARS.map(emptyRect);
    const targets: RowTarget[] = CARS.map(() => ({ hidden: false, row: emptyRect(), rowRadius: 16, thumb: emptyRect(), thumbRadius: 10 }));
    let bound: Bound = { pieces: [], rows: [], sideItems: [], sidebar: null, titlebar: null };

    // El film se carga apenas se abre la página: es lo primero que se ve.
    film.poster = small ? FILM_POSTER_MOBILE : FILM_POSTER;
    film.src = small ? FILM_VIDEO_MOBILE : FILM_VIDEO;
    film.preload = "auto";
    film.load();

    const requestVideo = () => {
      if (videoRequested) return;
      videoRequested = true;
      video.src = small ? JOURNEY_VIDEO_MOBILE : JOURNEY_VIDEO;
      video.preload = "auto";
      video.load();
    };
    const ready = (media: HTMLVideoElement) =>
      media.readyState >= 3 && Number.isFinite(media.duration) && media.duration > 0;
    const videoReady = () => ready(video);
    const filmReady = () => ready(film);

    /* Texto de la portada: 1 visible, 0 ido (sube un poco al irse). */
    const setHero = (k: number) => {
      fade(heroEl, k, 0, -28 * (1 - k));
      heroEl.style.visibility = k <= 0 ? "hidden" : "";
    };

    /* Ventana en la "foto del inventario": centrada, entera y acercándose despacio. */
    const fotoAt = (ms: number) => {
      const s = s0 * lerp(DRIFT_FROM, 1, easeOutCubic(range(ms, T.drift[0], T.drift[1])));
      return {
        s,
        tx: vw / 2 - slotBox.x - (s * slotBox.w) / 2,
        ty: vh / 2 - slotBox.y - (s * slotBox.h) / 2,
      };
    };

    const windowAt = (ms: number) => {
      const foto = fotoAt(Math.min(ms, T.glide[0]));
      const g = glideEase(range(ms, T.glide[0], T.glide[1]));
      return { s: lerp(foto.s, 1, g), tx: lerp(foto.tx, 0, g), ty: lerp(foto.ty, 0, g) };
    };

    const localOf = (rect: DOMRect, origin: DOMRect, scale: number): Rect => ({
      h: rect.height / scale,
      w: rect.width / scale,
      x: (rect.left - origin.left) / scale,
      y: (rect.top - origin.top) / scale,
    });

    const radiusOf = (el: Element, fallback: number) => {
      const value = Number.parseFloat(window.getComputedStyle(el).borderTopLeftRadius);
      return Number.isFinite(value) ? value : fallback;
    };

    const measureRows = () => {
      const winRect = win.getBoundingClientRect();
      const scale = winRect.width / Math.max(slotBox.w, 1);
      if (!scale) return;
      const rows = app.querySelectorAll<HTMLElement>(".ma-inv__row");
      if (rows.length < CARS.length) return;
      const main = app.querySelector<HTMLElement>(".ma-app__main");
      const visible = main ? localOf(main.getBoundingClientRect(), winRect, scale) : null;
      rows.forEach((row, index) => {
        const target = targets[index];
        const thumb = row.querySelector<HTMLElement>(".ma-inv__thumb");
        if (!target || !thumb) return;
        target.row = localOf(row.getBoundingClientRect(), winRect, scale);
        target.thumb = localOf(thumb.getBoundingClientRect(), winRect, scale);
        target.rowRadius = radiusOf(row, 16);
        target.thumbRadius = radiusOf(thumb, 10);
        target.hidden = visible ? target.thumb.y + target.thumb.h / 2 > visible.y + visible.h : false;
      });
    };

    const measure = () => {
      const rect = section.getBoundingClientRect();
      top = rect.top + window.scrollY;
      vw = window.innerWidth;
      vh = window.innerHeight;
      travel = Math.max(rect.height - vh, 1);
      const stageRect = stage.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      slotBox.x = slotRect.left - stageRect.left;
      slotBox.y = slotRect.top - stageRect.top;
      slotBox.w = Math.max(slotRect.width, 1);
      slotBox.h = Math.max(slotRect.height, 1);
      s0 = Math.min(vw / slotBox.w, vh / slotBox.h) * 0.97;

      // Donde quedan los autos en el último frame del video, pasado al espacio de la ventana.
      const start = fotoAt(0);
      const frameRect = frame.getBoundingClientRect();
      const fx = frameRect.left - stageRect.left;
      const fy = frameRect.top - stageRect.top;
      JOURNEY_VIDEO_END.forEach((spot, index) => {
        starts[index] = {
          h: (spot.h * frameRect.height) / start.s,
          w: (spot.w * frameRect.width) / start.s,
          x: (fx + spot.x * frameRect.width - slotBox.x - start.tx) / start.s,
          y: (fy + spot.y * frameRect.height - slotBox.y - start.ty) / start.s,
        };
      });
      measureRows();
    };
    remeasureRef.current = measureRows;

    /** Busca las piezas reales de la app que se animan (cambian si cambia la pantalla). */
    const bind = () => {
      const rows = Array.from(app.querySelectorAll<HTMLElement>(".ma-inv__row")).slice(0, CARS.length);
      if (rows.length < CARS.length) return false;
      const pick = (selector: string) => app.querySelector<HTMLElement>(selector);
      const piece = (selector: string, span: readonly [number, number]) => {
        const el = pick(selector);
        return el ? [{ el, span }] : [];
      };
      bound = {
        pieces: [
          ...piece(".ma-s__header", T.header),
          ...piece(".ma-tabs", T.tabs),
          ...piece(".ma-inv__filters", T.filters),
          ...piece(".ma-inv__status", T.status),
        ],
        rows: rows.map((row) => {
          const price = row.querySelector<HTMLElement>(".ma-inv__price");
          return {
            button: row.querySelector<HTMLElement>(".ma-inv__open"),
            money: row.querySelector<HTMLElement>(".ma-inv__money"),
            priceNode: price?.firstChild instanceof Text ? price.firstChild : null,
            row,
            texts: Array.from(row.querySelectorAll<HTMLElement>(".ma-inv__info > *")),
          };
        }),
        sideItems: Array.from(
          app.querySelectorAll<HTMLElement>(".ma-app__brand, .ma-app__group, .ma-app__side-item, .ma-app__user")
        ),
        sidebar: pick(".ma-app__sidebar"),
        titlebar: pick(".ma-app__titlebar"),
      };
      return true;
    };

    /* Cada auto, del lugar donde lo deja el video a su miniatura (espacio local de la ventana). */
    const renderTiles = (ms: number, show: boolean) => {
      CARS.forEach((_, index) => {
        const tile = tileRefs.current[index];
        if (!tile) return;
        const target = targets[index];
        const visible = show && ms < tileHide(index) && target.thumb.w > 0;
        tile.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const a = starts[index];
        const b = target.thumb;
        const delay = index * 40;
        const k = settleEase(range(ms, T.settle[0] + delay, T.settle[1] + delay));
        const w = a.w * Math.pow(b.w / Math.max(a.w, 1), k);
        const h = a.h * Math.pow(b.h / Math.max(a.h, 1), k);
        const cx = lerp(a.x + a.w / 2, b.x + b.w / 2, k);
        const cy = lerp(a.y + a.h / 2, b.y + b.h / 2, k);
        tile.style.width = `${w}px`;
        tile.style.height = `${h}px`;
        tile.style.borderRadius = `${target.thumbRadius}px`;
        tile.style.transform = `translate3d(${cx - w / 2}px, ${cy - h / 2}px, 0)`;
        const appear = smooth(range(ms, 0, 140));
        const leave = target.hidden ? 1 - smooth(range(k, 0.3, 0.9)) : 1;
        const alpha = appear * leave;
        tile.style.opacity = alpha >= 1 ? "" : String(alpha);
      });
    };

    const renderRows = (ms: number) => {
      bound.rows.forEach((rb, index) => {
        const target = targets[index];
        const reveal = rowReveal(index);
        if (!target) return;
        if (ms < reveal) {
          rb.row.style.opacity = "0";
          rb.row.style.clipPath = "";
          return;
        }
        rb.row.style.opacity = "";
        const rk = easeOutExpo(range(ms, reveal, reveal + 680));
        if (rk >= 1) {
          rb.row.style.clipPath = "";
        } else {
          const k = 1 - rk;
          const insetTop = (target.thumb.y - target.row.y) * k;
          const insetLeft = (target.thumb.x - target.row.x) * k;
          const insetRight = (target.row.x + target.row.w - (target.thumb.x + target.thumb.w)) * k;
          const insetBottom = (target.row.y + target.row.h - (target.thumb.y + target.thumb.h)) * k;
          const radius = lerp(target.thumbRadius, target.rowRadius, rk);
          rb.row.style.clipPath = `inset(${insetTop}px ${insetRight}px ${insetBottom}px ${insetLeft}px round ${radius}px)`;
        }
        rb.texts.forEach((el, j) => {
          const k = easeOutCubic(range(ms, reveal + 140 + j * 70, reveal + 600 + j * 70));
          fade(el, k, -10 * (1 - k), 0);
        });
        const km = easeOutCubic(range(ms, reveal + 260, reveal + 760));
        fade(rb.money, km, 10 * (1 - km), 0);
        const kb = easeOutCubic(range(ms, reveal + 340, reveal + 820));
        fade(rb.button, kb, 8 * (1 - kb), 0);
        // El precio cuenta hasta su valor (si los montos no están ocultos).
        const current = rb.priceNode?.nodeValue ?? "";
        const first = current.search(/\d/);
        if (rb.priceNode && first >= 0) {
          const kc = easeOutCubic(range(ms, reveal + 200, reveal + 1000));
          const price = CARS[index].price;
          const text = `${current.slice(0, first)}${formatNumber(kc >= 1 ? price : price * lerp(0.82, 1, kc))}`;
          if (current !== text) rb.priceNode.nodeValue = text;
        }
      });
    };

    /** Todo lo que pasa después del video. `showTiles` es falso en reposo (antes de la animación). */
    const render = (ms: number, showTiles: boolean) => {
      shade.style.opacity = showTiles ? String(smooth(range(ms, T.shade[0], T.shade[1]))) : "0";
      const out = smooth(range(ms, T.sceneOut[0], T.sceneOut[1]));
      scene.style.opacity = String(1 - out);
      scene.style.visibility = out >= 1 ? "hidden" : "";

      const w = windowAt(ms);
      win.style.transform = ms >= T.glide[1] ? "" : `translate3d(${w.tx}px, ${w.ty}px, 0) scale(${w.s})`;
      app.style.opacity = String(smooth(range(ms, T.app[0], T.app[1])));
      bezel.style.opacity = String(smooth(range(ms, T.bezel[0], T.bezel[1])));

      const tb = easeOutCubic(range(ms, T.titlebar[0], T.titlebar[1]));
      fade(bound.titlebar, tb, 0, -8 * (1 - tb));
      const sb = easeOutCubic(range(ms, T.sidebar[0], T.sidebar[1]));
      fade(bound.sidebar, sb, -14 * (1 - sb), 0);
      bound.sideItems.forEach((el, j) => {
        const start = T.sideItems + j * 35;
        const k = easeOutCubic(range(ms, start, start + 420));
        fade(el, k, -10 * (1 - k), 0);
      });
      bound.pieces.forEach(({ el, span }) => {
        const k = easeOutCubic(range(ms, span[0], span[1]));
        fade(el, k, 0, 10 * (1 - k));
      });

      renderTiles(ms, showTiles);
      renderRows(ms);

      const tk = easeOutCubic(range(ms, T.tour[0], T.tour[1]));
      fade(tour, tk, -36 * (1 - tk), 0);
    };

    const showVideo = (visible: boolean) => {
      video.style.opacity = visible ? "1" : "0";
      if (!visible) video.style.transform = "";
    };

    /* Ubicación del video según por dónde va: calza con el film al principio y
       entra con un fundido corto (también al volver para atrás). */
    const placeVideo = () => {
      const duration = video.duration || 1;
      const e = smooth(clamp(video.currentTime / duration));
      const a = VIDEO_ALIGN;
      video.style.transform = `translate(${lerp(a.tx, 0, e) * 100}%, ${lerp(a.ty, 0, e) * 100}%) scale(${lerp(a.sx, 1, e)}, ${lerp(a.sy, 1, e)})`;
      video.style.opacity = String(smooth(range(video.currentTime, 0, 0.3)));
    };

    /* Film quieto en la portada (luces prendidas). */
    const restFilm = () => {
      film.pause();
      if (filmReady() || film.readyState >= 1) film.currentTime = FILM_REST;
      introDone = true;
    };

    const stopAt = (end: boolean) => {
      mode = "idle";
      atEnd = end;
      clock = end ? TOTAL : 0;
      showVideo(false);
      video.pause();
      render(clock, false);
      if (end) {
        film.pause();
        setHero(0);
      } else {
        restFilm();
        setHero(1);
      }
      section.toggleAttribute("data-interactive", end);
    };

    /* Fin de la animación: el scroll salta (sin que se note, la escena está fija) y se libera. */
    const settle = (end: boolean) => {
      stopAt(end);
      jumpScroll(top + (end ? P.landed : 0) * travel);
      unlockScroll();
      delete root.dataset.navHidden;
    };

    /* Saltos grandes (anclas, teclas Inicio/Fin): sin animación. */
    const snap = (end: boolean) => {
      bind();
      measure();
      stopAt(end);
    };

    const resetMainScroll = () => {
      const main = app.querySelector<HTMLElement>(".ma-app__main");
      if (main) main.scrollTop = 0;
    };

    const start = (forward: boolean) => {
      lockScroll();
      requestVideo();
      root.dataset.navHidden = "true";
      section.removeAttribute("data-interactive");
      if (screenRef.current !== "inventario") setScreen("inventario");
      resetMainScroll();
      prepareFrames = 0;
      mode = forward ? "prepare-forward" : "prepare-reverse";
    };

    const playFilm = () => {
      filmLastTime = -1;
      filmStill = 0;
      void film.play().catch(() => {
        // Sin permiso para reproducir: seguimos con la transición.
        mode = "video-wait";
        waited = 0;
      });
      mode = "film";
    };

    const beginVideo = () => {
      video.playbackRate = VIDEO_RATE;
      video.currentTime = 0;
      placeVideo();
      void video.play().catch(() => {
        // Sin video (o sin permiso para reproducir): seguimos con el resto.
        showVideo(false);
        mode = "forward";
        clock = 0;
      });
      mode = "video";
    };

    const tick = (now: number) => {
      if (destroyed) return;
      const dt = last ? Math.min(Math.max(now - last, 0), 48) : 16;
      last = now;
      // Posición viva de la sección: lo de arriba puede cambiar de alto después de montar.
      const rect = section.getBoundingClientRect();
      const y = window.scrollY;
      top = rect.top + y;
      travel = Math.max(rect.height - window.innerHeight, 1);
      const p = (y - top) / travel;
      stage.toggleAttribute("data-active", y >= top - 1 || mode !== "idle");

      // Al entrar: las luces terminan de prenderse y la portada queda quieta.
      if (mode === "idle" && !atEnd && !introDone) {
        if (film.paused && filmReady() && film.currentTime < FILM_REST) {
          void film.play().catch(() => {
            introDone = true;
          });
        } else if (film.currentTime >= FILM_REST) {
          film.pause();
          introDone = true;
        }
      }

      if (mode === "idle" && !userActive) {
        // Hasta que el visitante mueve algo (recarga a mitad de página, enlace directo): sin animar.
        if (!atEnd && p >= P.trigger) snap(true);
        else if (atEnd && p <= 0) snap(false);
      } else if (mode === "idle") {
        if (isProgrammaticScroll()) {
          if (!atEnd && p >= P.trigger) snap(true);
          else if (atEnd && p <= 0) snap(false);
        } else if (!atEnd) {
          if (p >= 1) snap(true);
          else if (p >= P.trigger) start(true);
        } else if (p <= 0) {
          snap(false);
        } else if (p < P.reverse) {
          start(false);
        }
      }

      if (mode === "prepare-forward" || mode === "prepare-reverse") {
        prepareFrames += 1;
        const isReady = screenRef.current === "inventario" && bind();
        if (isReady || prepareFrames > 40) {
          measure();
          if (mode === "prepare-forward") {
            render(0, false);
            heroClock = 0;
            waited = 0;
            introDone = true;
            if (filmReady()) playFilm();
            else mode = "film-wait";
          } else {
            // Debajo de la ventana vuelve el último frame del video (negro con los tres autos),
            // y debajo del video, el final del film (los boxes).
            film.pause();
            if (filmReady()) film.currentTime = Math.max(film.duration - 0.05, 0);
            if (videoReady()) {
              video.pause();
              video.currentTime = Math.max(video.duration - 0.05, 0);
              placeVideo();
            }
            mode = "reverse";
            clock = TOTAL;
          }
        }
      }

      // El texto de la portada se va apenas arranca la animación.
      if (mode === "film-wait" || mode === "film") {
        heroClock += dt;
        setHero(1 - smooth(range(heroClock, 0, HERO_OUT)));
      }

      if (mode === "film-wait") {
        waited += dt;
        if (filmReady()) playFilm();
        else if (waited > FILM_WAIT_MS) {
          setHero(0);
          waited = 0;
          mode = "video-wait";
        }
      } else if (mode === "film") {
        // Si la red frena el film mucho tiempo, seguimos sin él.
        if (film.currentTime === filmLastTime) filmStill += dt;
        else filmStill = 0;
        filmLastTime = film.currentTime;
        const end = film.duration - 0.05;
        if (film.ended || film.currentTime >= end || filmStill > FILM_STALL_MS) {
          setHero(0);
          waited = 0;
          if (videoReady()) beginVideo();
          else mode = "video-wait";
        }
      } else if (mode === "video-wait") {
        waited += dt;
        if (videoReady()) beginVideo();
        else if (waited > VIDEO_WAIT_MS) {
          mode = "forward";
          clock = 0;
        }
      } else if (mode === "video") {
        placeVideo();
        const end = video.duration - 0.04;
        if (video.ended || video.currentTime >= end) {
          video.pause();
          film.pause();
          mode = "forward";
          clock = 0;
        }
      } else if (mode === "forward") {
        clock = Math.min(TOTAL, clock + dt);
        render(clock, true);
        if (clock >= TOTAL) settle(true);
      } else if (mode === "reverse") {
        clock = Math.max(0, clock - dt * REVERSE_SPEED);
        render(clock, true);
        if (clock <= 0) {
          render(0, false);
          if (videoReady()) {
            // Ahora el video va para atrás, hasta los boxes.
            mode = "video-reverse";
          } else {
            clock = 0;
            rewindSwitched = false;
            mode = "rewind";
          }
        }
      } else if (mode === "video-reverse") {
        if (!video.seeking) {
          const next = video.currentTime - (dt / 1000) * VIDEO_REVERSE_SPEED;
          if (next <= 0) {
            video.currentTime = 0;
            clock = 0;
            rewindSwitched = false;
            mode = "rewind";
          } else {
            video.currentTime = next;
          }
        }
        if (mode === "video-reverse") placeVideo();
      } else if (mode === "rewind") {
        // Fundido corto a negro y vuelve la portada.
        if (!rewindSwitched || !film.seeking) clock += dt;
        const down = smooth(range(clock, REWIND.down[0], REWIND.down[1]));
        const up = smooth(range(clock, REWIND.up[0], REWIND.up[1]));
        shade.style.opacity = String(down * (1 - up));
        if (!rewindSwitched && clock >= REWIND.down[1]) {
          rewindSwitched = true;
          showVideo(false);
          restFilm();
        }
        setHero(smooth(range(clock, REWIND.heroIn[0], REWIND.heroIn[1])));
        if (clock >= REWIND.total) settle(false);
      }

      raf = window.requestAnimationFrame(tick);
    };

    const onResize = () => {
      measure();
      if (mode === "idle") render(clock, false);
    };

    bind();
    measure();
    render(0, false);
    setHero(1);
    window.addEventListener("resize", onResize);
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      window.addEventListener(type, onInput, { passive: true });
    }
    const observer = new ResizeObserver(() => onResize());
    observer.observe(slot);
    // Las fuentes cambian el alto de las filas: medimos de nuevo cuando cargan.
    void document.fonts?.ready.then(() => {
      if (!destroyed) onResize();
    });
    raf = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      remeasureRef.current = null;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
        window.removeEventListener(type, onInput);
      }
      observer.disconnect();
      video.pause();
      film.pause();
      unlockScroll();
      delete root.dataset.navHidden;
      delete section.dataset.armed;
      section.removeAttribute("data-interactive");
      stage.removeAttribute("data-active");
      for (const el of [win, tour, app, scene, shade, bezel, video, heroEl]) {
        el.style.removeProperty("transform");
        el.style.removeProperty("visibility");
        el.style.removeProperty("opacity");
      }
    };
  }, []);

  const activeTour = tourIdFor(screen);

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = Math.max(0, TOUR.findIndex((item) => item.id === activeTour));
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % TOUR.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + TOUR.length) % TOUR.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = TOUR.length - 1;
    setScreen(TOUR[next].id);
    const button = tablistRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
    button?.focus();
  };

  return (
    <section aria-label="Mi Agencia: tu agencia, tu inventario y la demo de la app" className="ma-journey" ref={sectionRef}>
      <div className="ma-journey__anchor" id="recorre" />
      <div className="ma-journey__stage" ref={stageRef} style={themeStyle}>
        <div className="ma-journey__hero" ref={heroRef}>
          <div aria-hidden="true" className="ma-journey__hero-media">
            <picture>
              <source media="(max-width: 860px)" srcSet={FILM_POSTER_MOBILE} />
              <img alt="" decoding="async" src={FILM_POSTER} />
            </picture>
          </div>
          <div className="ma-hero__pin">
            <div className="ma-hero__copy">
              <h1 className="ma-hero__title">{hero.title}</h1>
              <p className="ma-hero__body">{hero.body}</p>
              <HeroActions />
            </div>
          </div>
        </div>

        <div className="ma-journey__demo">
          <div className="ma-tour" ref={tourRef}>
            <p className="ma-eyebrow">Recorré la app</p>
            <h2 className="ma-tour__title">Probala antes de descargarla</h2>
            <p className="ma-tour__line">Hacé clic en el menú y mirá cómo trabaja tu agencia.</p>
            <div aria-label="Secciones de la app" className="ma-tour__list" onKeyDown={onTabKey} ref={tablistRef} role="tablist">
              {TOUR.map((item, index) => {
                const selected = activeTour === item.id;
                const tabbable = selected || (activeTour === null && index === 0);
                return (
                  <button
                    aria-controls={panelId}
                    aria-selected={selected}
                    className="ma-tour__item"
                    id={`${baseId}-tab-${item.id}`}
                    key={item.id}
                    onClick={() => setScreen(item.id)}
                    role="tab"
                    tabIndex={tabbable ? 0 : -1}
                    type="button"
                  >
                    <span aria-hidden="true" className="ma-tour__dot" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="ma-journey__slot" ref={slotRef}>
            <div className="ma-journey__window" ref={windowRef}>
              <div aria-hidden="true" className="ma-journey__bezel" ref={bezelRef} />
              <div className="ma-journey__app" ref={appRef}>
                <AppWindow
                  carIndex={carIndex}
                  labelledBy={activeTour ? `${baseId}-tab-${activeTour}` : undefined}
                  onNavigate={navigate}
                  onOpenCar={openCar}
                  panelId={panelId}
                  screen={screen}
                />
              </div>
              <div aria-hidden="true" className="ma-jx-layer">
                {CARS.map((car, index) => (
                  <div
                    className="ma-jx-tile"
                    key={car.code}
                    ref={(node) => {
                      tileRefs.current[index] = node;
                    }}
                    style={{ backgroundImage: `url(${car.thumb})` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="ma-journey__scene" ref={sceneRef}>
          <div className="ma-journey__frame" ref={frameRef}>
            <img
              alt="Vista cenital de tres boxes con un hatchback, un sedán y una pickup"
              className="ma-journey__frame-img"
              decoding="async"
              src={FILM_FINAL_FRAME}
            />
            <video aria-hidden="true" className="ma-jx-film" disablePictureInPicture muted playsInline preload="none" ref={filmRef} />
            <video aria-hidden="true" className="ma-jx-video" disablePictureInPicture muted playsInline preload="none" ref={videoRef} />
            {CARS.map((car, index) => {
              const box = FINAL_BOXES[index];
              return (
                <div
                  className="ma-bay-card"
                  key={car.code}
                  style={{
                    height: `${box.h * 100}%`,
                    left: `${box.x * 100}%`,
                    top: `${box.y * 100}%`,
                    width: `${box.w * 100}%`,
                  }}
                >
                  <div className="ma-bay-card__info">
                    <span className="ma-bay-card__name">
                      {car.brand} {car.model} <span className="ma-mono">{car.year}</span>
                    </span>
                    <Money className="ma-bay-card__price" value={car.price} />
                    <span className="ma-badge-ok">
                      <span className="ma-dot" /> Disponible
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="ma-journey__shade" ref={shadeRef} />
        </div>
      </div>
    </section>
  );
}
