import { useEffect, useRef } from "react";

/*
 * Luz de estudio: un halo cálido sigue al mouse y, donde pega, deja ver la
 * piedra negra pulida del piso (textura de Higgsfield). La piedra queda quieta
 * respecto de la pantalla y solo se mueve la "lámpara", así que todo son
 * transforms en la GPU. En pantallas táctiles (o si el mouse se queda quieto)
 * la luz deriva sola, despacio. Con reduced motion queda fija.
 */

const IDLE_MS = 7000;

export function StudioLight() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const stoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const lamp = lampRef.current;
    const stone = stoneRef.current;
    const host = root?.parentElement;
    if (!root || !lamp || !stone || !host) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.32 };
    const target = { ...pos };
    let lastMove = -Infinity;
    let visible = false;
    let raf = 0;
    let last = performance.now();

    const place = () => {
      const r = lamp.offsetWidth / 2;
      const x = pos.x - r;
      const y = pos.y - r;
      lamp.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      stone.style.transform = `translate3d(${(-x).toFixed(1)}px, ${(-y).toFixed(1)}px, 0)`;
    };

    const tick = (now: number) => {
      if (!visible) {
        raf = 0;
        return;
      }
      const dt = Math.min(64, now - last);
      last = now;
      if (!finePointer || now - lastMove > IDLE_MS) {
        // Deriva lenta en forma de ocho por la mitad alta de la pantalla.
        const t = now / 1000;
        const w = window.innerWidth;
        const h = window.innerHeight;
        target.x = w * (0.5 + 0.3 * Math.sin(t * 0.11));
        target.y = h * (0.38 + 0.16 * Math.sin(t * 0.22 + 1.3));
      }
      const follow = 1 - Math.pow(1 - (finePointer && now - lastMove <= IDLE_MS ? 0.085 : 0.02), dt / 16.7);
      pos.x += (target.x - pos.x) * follow;
      pos.y += (target.y - pos.y) * follow;
      place();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      lastMove = performance.now();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      root.dataset.on = visible ? "true" : "false";
      if (visible && !reduce && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    observer.observe(host);
    place();
    if (!reduce) window.addEventListener("pointermove", onMove, { passive: true });
    const onResize = () => place();
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div aria-hidden="true" className="ma-studio" data-on="false" ref={rootRef}>
      <div className="ma-studio__lamp" ref={lampRef}>
        <div className="ma-studio__stone" ref={stoneRef} />
      </div>
    </div>
  );
}
