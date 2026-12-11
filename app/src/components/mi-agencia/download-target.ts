import { useEffect, useState } from "react";

import { CONTACT, DOWNLOAD_URL, hasDownload, whatsappLink } from "@/site-config";
import { smoothScrollTo } from "./scroll-control";

/** A dónde lleva "Descargar para Windows": el instalador o, mientras no esté, WhatsApp. */
export function downloadTarget() {
  if (hasDownload()) {
    return { href: DOWNLOAD_URL, external: false };
  }
  return { href: whatsappLink(CONTACT.downloadMessage), external: true };
}

export function linkProps() {
  const target = downloadTarget();
  return target.external
    ? { href: target.href, rel: "noopener noreferrer", target: "_blank" }
    : { href: target.href, download: "" };
}

/** null mientras no se sabe (SSR / antes de montar). */
export function useIsWindows() {
  const [isWindows, setIsWindows] = useState<boolean | null>(null);
  useEffect(() => {
    const nav = window.navigator as Navigator & { userAgentData?: { platform?: string } };
    const platform = nav.userAgentData?.platform ?? nav.platform ?? "";
    const agent = nav.userAgent ?? "";
    setIsWindows(/win/i.test(platform) || /windows/i.test(agent));
  }, []);
  return isWindows;
}

/** Si el visitante no está en Windows, el CTA lo lleva al aviso de la sección de descarga. */
export function goToDownloadNotice(event: { preventDefault: () => void }) {
  event.preventDefault();
  const target = document.getElementById("descargar");
  if (!target) return;
  smoothScrollTo(target);
}
