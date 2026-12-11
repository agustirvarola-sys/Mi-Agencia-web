import { useEffect, useRef, useState } from "react";
import { WindowsLogo } from "@phosphor-icons/react";

import { Logo } from "./brand";
import { goToDownloadNotice, linkProps, useIsWindows } from "./download-target";
import { smoothScrollTo } from "./scroll-control";

export function SiteChrome() {
  return (
    <>
      <a className="ma-skip" href="#contenido">
        Saltar al contenido
      </a>
      <SmoothScroll />
      <SiteNav />
      <GoldCursor />
      <div aria-hidden="true" className="ma-grain" />
    </>
  );
}

/** Scroll suave (Lenis): el film y las transiciones avanzan sin saltos de rueda. */
function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let instance: { destroy: () => void } | null = null;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ anchors: false, autoRaf: true, lerp: 0.085, wheelMultiplier: 0.9 });
      instance = lenis;
      (window as Window & { __maLenis?: unknown }).__maLenis = lenis;
    });
    // Anclas del sitio: salto suave, marcado para que la transición no se dispare en el camino.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
      const id = decodeURIComponent(link?.getAttribute("href")?.slice(1) ?? "");
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      smoothScrollTo(target);
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelled = true;
      document.removeEventListener("click", onClick);
      instance?.destroy();
      delete (window as Window & { __maLenis?: unknown }).__maLenis;
    };
  }, []);
  return null;
}

function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="ma-nav" data-scrolled={scrolled || undefined}>
      <a aria-label="Mi Agencia, volver arriba" className="ma-nav__brand" href="#contenido">
        <Logo size={34} />
      </a>
      <nav aria-label="Secciones" className="ma-nav__links">
        <a href="#recorre">Recorré la app</a>
        <a href="#planes">Planes</a>
        <a href="#preguntas">Preguntas</a>
      </nav>
      <NavDownload />
    </header>
  );
}

/** CTA del nav: compacta, el borde dorado se llena de abajo hacia arriba. */
function NavDownload() {
  const isWindows = useIsWindows();
  return (
    <a
      className="ma-cta-nav"
      {...linkProps()}
      onClick={(event) => {
        if (isWindows === false) goToDownloadNotice(event);
      }}
    >
      <WindowsLogo size={16} weight="fill" />
      <span>Descargar</span>
    </a>
  );
}

const INTERACTIVE = 'a, button, [role="tab"], [role="radio"], summary, label, input[type="range"], [data-cursor="hover"]';
const TEXTUAL = 'input[type="text"], input[type="email"], input[type="number"], input:not([type]), textarea';

/** Cursor custom (tier spectacle): anillo fino dorado + punto. Solo con mouse y sin reduced motion. */
function GoldCursor() {
  const ringRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!fine.matches || reduce.matches || !ring || !dot) return;

    setOn(true);
    const root = document.documentElement;
    root.classList.add("ma-cursor-on");

    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let scale = 1;
    let targetScale = 1;
    let raf = 0;

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      const textual = Boolean(target?.closest(TEXTUAL));
      const hover = !textual && Boolean(target?.closest(INTERACTIVE));
      targetScale = hover ? 1.65 : 1;
      ring.dataset.hidden = textual ? "true" : "";
      dot.dataset.hidden = textual ? "true" : "";
      ring.dataset.visible = "true";
      dot.dataset.visible = "true";
    };
    const onLeave = () => {
      ring.dataset.visible = "";
      dot.dataset.visible = "";
    };
    const onDown = () => {
      targetScale *= 0.85;
    };
    const onUp = () => {
      targetScale /= 0.85;
    };

    const loop = () => {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      scale += (targetScale - scale) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = window.requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      root.classList.remove("ma-cursor-on");
    };
  }, []);

  return (
    <div aria-hidden="true" className="ma-cursor" data-on={on || undefined}>
      <span className="ma-cursor__ring" ref={ringRef} />
      <span className="ma-cursor__dot" ref={dotRef} />
    </div>
  );
}
