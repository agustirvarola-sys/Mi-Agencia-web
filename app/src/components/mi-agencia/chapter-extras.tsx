import { ArrowDown } from "@phosphor-icons/react";

import { goToDownloadNotice, linkProps, useIsWindows } from "./download-target";
import { Money } from "./money";

/** CTA del hero: pastilla sólida dorada; la flecha baja y vuelve al hover. */
export function HeroActions() {
  const isWindows = useIsWindows();
  return (
    <div className="ma-hero-actions">
      <a
        className="ma-cta-hero"
        {...linkProps()}
        onClick={(event) => {
          if (isWindows === false) goToDownloadNotice(event);
        }}
      >
        <span>Descargar para Windows</span>
        <span aria-hidden="true" className="ma-cta-hero__arrow">
          <ArrowDown size={18} weight="bold" />
        </span>
      </a>
      <a className="ma-tour-link" href="#recorre">
        Probala acá
      </a>
    </div>
  );
}

/** Línea mono de la ficha: código interno, días en stock y precio. */
export function SpecLine({ code, days, price }: { code: string; days: number; price: number }) {
  return (
    <p className="ma-spec">
      <span>{code}</span>
      <span>{days} días en stock</span>
      <Money value={price} />
    </p>
  );
}
