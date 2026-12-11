import { createFileRoute } from "@tanstack/react-router";

import { SiteChrome } from "@/components/mi-agencia/site-chrome";
import { InventoryJourney } from "@/components/mi-agencia/inventory-journey";
import { DayInAgency } from "@/components/mi-agencia/day-in-agency";
import { DailyDetails } from "@/components/mi-agencia/daily-details";
import { PlansSection } from "@/components/mi-agencia/plans";
import { DownloadSection } from "@/components/mi-agencia/download";
import { FaqSection, SiteFooter } from "@/components/mi-agencia/faq-footer";
import { StudioLight } from "@/components/mi-agencia/studio-light";
import { ClosingFilm } from "@/components/mi-agencia/closing-film";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <>
      <SiteChrome />
      <main className="ma-main" id="contenido">
        {/* Portada + film + transición + demo: una sola animación que arranca con el scroll. */}
        <InventoryJourney />
        {/* Un día en tu agencia: recorrido con tiempo propio por cinco momentos del día. */}
        <DayInAgency />
        {/* De acá al cierre, la luz de estudio sigue al mouse sobre la piedra negra. */}
        <div className="ma-after">
          <StudioLight />
          <PlansSection />
          <DownloadSection />
          <DailyDetails />
          <FaqSection />
        </div>
        <ClosingFilm />
      </main>
      <SiteFooter />
    </>
  );
}
