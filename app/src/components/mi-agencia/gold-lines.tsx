import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/*
 * Líneas doradas: los títulos quedan "estacionados" dentro de un box como los
 * del film. Cuando el título entra en pantalla, las dos mitades del box se
 * dibujan solas desde arriba y se encuentran abajo al centro (animación con
 * tiempo propio, no atada al scroll). Con reduced motion aparecen ya dibujadas.
 */

type HeadingTag = "h1" | "h2" | "h3";

interface Size {
  w: number;
  h: number;
}

export function GoldTitle({
  as: Tag = "h2",
  className,
  id,
  children,
}: {
  as?: HeadingTag;
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    const wrap = wrapRef.current;
    if (!svg || !wrap) return;
    const measure = () => {
      const rect = svg.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(wrap);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          seen.disconnect();
        }
      },
      { threshold: 0.9, rootMargin: "0px 0px -12% 0px" }
    );
    seen.observe(wrap);
    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  let left = "";
  let right = "";
  if (size && size.w > 0 && size.h > 0) {
    const { w, h } = size;
    const s = 0.75; // medio trazo: las líneas quedan nítidas en píxel entero
    // Laterales cortos, como las líneas de un box visto desde arriba.
    const side = Math.round(Math.min(Math.max(h * 0.45, 18), 40));
    const top = h - side + s;
    const mid = Math.round(w / 2);
    left = `M${s},${top} L${s},${h - s} L${mid},${h - s}`;
    right = `M${w - s},${top} L${w - s},${h - s} L${mid},${h - s}`;
  }

  return (
    <Tag className={className} id={id}>
      <span className="ma-bay-wrap" data-drawn={drawn || undefined} ref={wrapRef}>
        {children}
        <svg
          aria-hidden="true"
          className="ma-bay"
          focusable="false"
          ref={svgRef}
          viewBox={size ? `0 0 ${size.w} ${size.h}` : "0 0 1 1"}
        >
          {left ? (
            <>
              <path d={left} pathLength={1} />
              <path d={right} pathLength={1} />
            </>
          ) : null}
        </svg>
      </span>
    </Tag>
  );
}
