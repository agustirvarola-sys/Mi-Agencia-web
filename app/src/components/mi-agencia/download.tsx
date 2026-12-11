import { DownloadSimple, Info, WindowsLogo } from "@phosphor-icons/react";

import { APP_SIZE_MB, APP_VERSION, hasDownload } from "@/site-config";
import { LogoMark } from "./brand";
import { linkProps, useIsWindows } from "./download-target";
import { GoldTitle } from "./gold-lines";

export function DownloadSection() {
  const isWindows = useIsWindows();
  const ready = hasDownload();
  const version = String(APP_VERSION).trim();
  const size = String(APP_SIZE_MB).trim();
  const details = [version ? `Versión ${version}` : "", size ? `${size} MB` : ""].filter(Boolean);

  return (
    <section aria-labelledby="ma-download-title" className="ma-section ma-download" id="descargar">
      <div className="ma-section__inner">
        <div className="ma-download__card">
          <div className="ma-download__mark">
            <LogoMark size={88} />
          </div>
          <div className="ma-download__copy">
            <GoldTitle className="ma-download__title" id="ma-download-title">
              Descargá Mi Agencia y empezá hoy.
            </GoldTitle>
            <p className="ma-download__text">Instalás, iniciás sesión y cargás tu stock. Funciona en las PC de tu agencia.</p>
            <p className="ma-download__req">
              <WindowsLogo size={16} weight="fill" /> Requisitos: Windows 10 u 11
            </p>
          </div>
          <div className="ma-download__action">
            <a className="ma-cta-download" {...linkProps()}>
              <span className="ma-cta-download__icon">
                <DownloadSimple size={22} weight="bold" />
              </span>
              <span>Descargar para Windows</span>
              <span aria-hidden="true" className="ma-cta-download__bar" />
            </a>
            {ready && details.length > 0 ? <p className="ma-download__meta ma-mono">{details.join(" · ")}</p> : null}
            {!ready ? <p className="ma-download__meta">Te pasamos el instalador por WhatsApp.</p> : null}
          </div>
          {isWindows === false ? (
            <p className="ma-download__notice" role="status">
              <Info size={18} /> Estás en otro sistema. Mi Agencia funciona en Windows 10 y 11: abrí esta página desde la PC de
              tu agencia para descargarla.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
