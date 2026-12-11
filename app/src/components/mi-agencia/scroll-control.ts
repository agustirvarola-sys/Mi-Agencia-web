/**
 * Control del scroll compartido: saltos suaves a anclas (marcados como
 * "programáticos" para que la transición no se dispare en el camino) y
 * bloqueo del scroll mientras corre la animación film → inventario.
 */

interface LenisLike {
  scrollTo: (target: number | HTMLElement, options?: Record<string, unknown>) => void;
}

const lenis = () => (window as Window & { __maLenis?: LenisLike }).__maLenis;

let pending = 0;
let token = 0;

export const SCROLL_SETTLED = "ma:scroll-settled";

export function isProgrammaticScroll() {
  return pending > 0;
}

/** Scroll suave hasta un elemento o una posición, avisando cuando termina. */
export function smoothScrollTo(target: HTMLElement | number) {
  const id = ++token;
  pending += 1;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    pending = Math.max(0, pending - 1);
    if (id === token) window.dispatchEvent(new Event(SCROLL_SETTLED));
  };
  const instance = lenis();
  if (instance) {
    instance.scrollTo(target, { duration: 1.5, onComplete: finish });
  } else {
    const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ behavior: "smooth", top });
  }
  // Si el visitante interrumpe el salto, el callback puede no llegar.
  window.setTimeout(finish, 1900);
}

/** Salto instantáneo (sin animación) que mantiene sincronizado a Lenis. */
export function jumpScroll(top: number) {
  const instance = lenis();
  if (instance) instance.scrollTo(top, { force: true, immediate: true });
  else window.scrollTo({ behavior: "instant" as ScrollBehavior, top });
}

const SCROLL_KEYS = new Set([" ", "Spacebar", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);

const block = (event: Event) => {
  if (event.cancelable) event.preventDefault();
  event.stopPropagation();
};

const blockKeys = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null;
  if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  if (SCROLL_KEYS.has(event.key)) block(event);
};

let locked = false;

/** Congela el scroll (rueda, touch y teclado) donde está. */
export function lockScroll() {
  if (locked) return;
  locked = true;
  jumpScroll(window.scrollY);
  document.documentElement.setAttribute("data-ma-lock", "");
  window.addEventListener("wheel", block, { capture: true, passive: false });
  window.addEventListener("touchmove", block, { capture: true, passive: false });
  window.addEventListener("keydown", blockKeys, { capture: true });
}

export function unlockScroll() {
  if (!locked) return;
  locked = false;
  document.documentElement.removeAttribute("data-ma-lock");
  window.removeEventListener("wheel", block, { capture: true });
  window.removeEventListener("touchmove", block, { capture: true });
  window.removeEventListener("keydown", blockKeys, { capture: true });
}
