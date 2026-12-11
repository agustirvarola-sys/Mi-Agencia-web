import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Check, WhatsappLogo } from "@phosphor-icons/react";

import { PRICING, recommendedPlan, whatsappLink } from "@/site-config";
import type { Plan, PlanId } from "@/site-config";
import { VehicleIcon } from "./brand";
import { GoldTitle } from "./gold-lines";
import { Money, useMoneyHidden } from "./money";

const PlansCanvas = lazy(() => import("./plans-canvas"));

export type Billing = "mensual" | "anual";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", " "];

/** Precio tipo odómetro: cada dígito es una tira que rueda hasta su valor. */
function Odometer({ value }: { value: number }) {
  const hidden = useMoneyHidden();
  const text = String(Math.round(value));
  const padded = text.padStart(Math.max(3, text.length), " ").split("");
  if (hidden) {
    return <span className="ma-odo ma-mono">{"*".repeat(text.length)}</span>;
  }
  return (
    <span className="ma-odo ma-mono">
      <span className="ma-visually-hidden">{text}</span>
      {padded.map((digit, index) => {
        const position = DIGITS.indexOf(digit);
        return (
          <span aria-hidden="true" className="ma-odo__col" data-blank={digit === " " || undefined} key={index}>
            <span className="ma-odo__strip" style={{ transform: `translateY(${(-position / DIGITS.length) * 100}%)` }}>
              {DIGITS.map((cell, cellIndex) => (
                <span key={cellIndex}>{cell === " " ? " " : cell}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function PlanCard({
  plan,
  billing,
  recommended,
}: {
  plan: Plan;
  billing: Billing;
  recommended: boolean;
}) {
  const price = billing === "anual" ? plan.annualMonthly : plan.monthly;
  return (
    <div className="ma-plan" data-featured={plan.badge ? "true" : undefined} data-recommended={recommended || undefined}>
      <span aria-hidden="true" className="ma-plan__sheen" />
      <div className="ma-plan__head">
        <VehicleIcon className="ma-plan__vehicle" kind={plan.vehicle} />
        {plan.badge ? <span className="ma-plan__badge">{plan.badge}</span> : null}
      </div>
      <h3 className="ma-plan__name">{plan.name}</h3>
      <p className="ma-plan__tagline">{plan.tagline}</p>
      <p className="ma-plan__price">
        <span className="ma-plan__currency ma-mono">{PRICING.currency}</span>
        <Odometer value={price} />
        <span className="ma-plan__per ma-mono">/mes</span>
      </p>
      <p className="ma-plan__billing">
        {billing === "anual" ? (
          <>
            Pagás <Money className="ma-mono" prefix={`${PRICING.currency} `} value={plan.monthly * 10} /> por año
          </>
        ) : (
          "Pagando mes a mes"
        )}
      </p>
      <ul className="ma-plan__features">
        {plan.features.map((feature) => (
          <li key={feature}>
            <Check size={14} weight="bold" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <a
        className="ma-plan-cta"
        href={whatsappLink(`Hola! Quiero el plan ${plan.name} de Mi Agencia`)}
        rel="noopener noreferrer"
        target="_blank"
      >
        Quiero este plan
      </a>
      <p className="ma-plan__reco" data-on={recommended || undefined}>
        Recomendado para tu stock
      </p>
    </div>
  );
}


/* Giro de las tarjetas al cambiar mensual/anual: media vuelta hasta quedar de
   canto, cambia el contenido y termina de entrar desde el otro lado (el texto
   nunca se ve espejado). En 3D gira la losa; acá solo cambiamos el contenido a
   tiempo y, sin 3D, giramos la tarjeta HTML. */
export const FLIP = { half: 340, enter: 430, stagger: 110, sheen: 820 };

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function FlipPlan({
  plan,
  billing,
  recommended,
  index,
  rotateSelf,
}: {
  plan: Plan;
  billing: Billing;
  recommended: boolean;
  index: number;
  rotateSelf: boolean;
}) {
  const [shown, setShown] = useState<Billing>(billing);
  const shownRef = useRef<Billing>(billing);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (billing === shownRef.current) return;
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      shownRef.current = billing;
      setShown(billing);
      return;
    }
    const delay = index * FLIP.stagger;
    const out = rotateSelf
      ? el.animate(
          [{ transform: "perspective(1600px) rotateY(0deg)" }, { transform: "perspective(1600px) rotateY(90deg)" }],
          { delay, duration: FLIP.half, easing: "cubic-bezier(0.55, 0, 0.9, 0.4)", fill: "forwards" }
        )
      : null;
    let enter: Animation | null = null;
    let sheen: Animation | null = null;
    const timer = window.setTimeout(() => {
      shownRef.current = billing;
      setShown(billing);
      if (rotateSelf) {
        enter = el.animate(
          [{ transform: "perspective(1600px) rotateY(-90deg)" }, { transform: "perspective(1600px) rotateY(0deg)" }],
          { duration: FLIP.enter, easing: "cubic-bezier(0.12, 0.7, 0.25, 1)" }
        );
        out?.cancel();
      }
      const glint = el.querySelector(".ma-plan__sheen");
      sheen =
        glint?.animate(
          [
            { opacity: 0, transform: "translateX(-140%) skewX(-16deg)" },
            { offset: 0.35, opacity: 1 },
            { opacity: 0, transform: "translateX(320%) skewX(-16deg)" },
          ],
          { duration: FLIP.sheen, easing: "cubic-bezier(0.3, 0.6, 0.3, 1)" }
        ) ?? null;
    }, delay + FLIP.half);
    return () => {
      window.clearTimeout(timer);
      out?.cancel();
      enter?.finish();
      sheen?.cancel();
    };
  }, [billing, index, rotateSelf]);

  return (
    <div className="ma-flip" ref={ref}>
      <PlanCard billing={shown} plan={plan} recommended={recommended} />
    </div>
  );
}

type StageMode = "dom" | "3d";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function useStageMode(): StageMode {
  const [mode, setMode] = useState<StageMode>("dom");
  useEffect(() => {
    const query = window.matchMedia(
      "(min-width: 1100px) and (min-height: 640px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    const update = () => setMode(query.matches && supportsWebGL() ? "3d" : "dom");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mode;
}

function DomPlans({ billing, recommended }: { billing: Billing; recommended: PlanId }) {
  const trackRef = useRef<HTMLDivElement>(null);
  // En el carrusel del celular arrancamos centrados en el plan del medio.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || track.scrollWidth <= track.clientWidth) return;
    const middle = track.children[1] as HTMLElement | undefined;
    if (middle) track.scrollLeft = middle.offsetLeft - (track.clientWidth - middle.clientWidth) / 2;
  }, []);
  return (
    <div aria-label="Planes" className="ma-plans__dom" ref={trackRef} role="list">
      {PRICING.plans.map((plan, index) => (
        <div className="ma-plans__dom-item" key={plan.id} role="listitem">
          <FlipPlan billing={billing} index={index} plan={plan} recommended={recommended === plan.id} rotateSelf />
        </div>
      ))}
    </div>
  );
}

export function PlansSection() {
  const [billing, setBilling] = useState<Billing>("mensual");
  const [stock, setStock] = useState(60);
  const mode = useStageMode();
  const recommended = recommendedPlan(stock);
  const recommendedName = PRICING.plans.find((plan) => plan.id === recommended)?.name ?? "";
  const max = 300;
  const fill: CSSProperties & Record<"--fill", string> = { "--fill": `${(stock / max) * 100}%` };

  const renderCard = (plan: Plan, index: number): ReactNode => (
    <FlipPlan billing={billing} index={index} plan={plan} recommended={recommended === plan.id} rotateSelf={false} />
  );

  return (
    <section aria-labelledby="ma-plans-title" className="ma-section ma-plans" id="planes">
      <div className="ma-section__inner ma-plans__intro">
        <GoldTitle as="h2" className="ma-plans__title" id="ma-plans-title">
          Elegí el plan para tu agencia.
        </GoldTitle>
        <p className="ma-plans__sub">Precios de referencia en dólares. Cambiás de plan cuando quieras.</p>
        <div className="ma-plans__controls">
          <div aria-label="Forma de pago" className="ma-billing" role="radiogroup">
            <button aria-checked={billing === "mensual"} className="ma-billing__opt" onClick={() => setBilling("mensual")} role="radio" type="button">
              Mensual
            </button>
            <button aria-checked={billing === "anual"} className="ma-billing__opt" onClick={() => setBilling("anual")} role="radio" type="button">
              Anual <small>{PRICING.annualNote}</small>
            </button>
            <span aria-hidden="true" className="ma-billing__thumb" data-pos={billing} />
          </div>
          <div className="ma-stock">
            <div className="ma-stock__top">
              <label htmlFor="ma-stock-range">¿Cuántos autos tenés en stock?</label>
              <output className="ma-mono" htmlFor="ma-stock-range">
                {stock >= max ? `${max}+` : stock} autos
              </output>
            </div>
            <input
              aria-valuetext={`${stock} autos, recomendado ${recommendedName}`}
              className="ma-stock__range"
              id="ma-stock-range"
              max={max}
              min={5}
              onChange={(event) => setStock(Number(event.target.value))}
              step={5}
              style={fill}
              type="range"
              value={stock}
            />
            <p className="ma-stock__reco" aria-live="polite">
              Te conviene el plan <strong>{recommendedName}</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="ma-plans__stage" data-mode={mode}>
        {mode === "3d" ? (
          <Suspense fallback={<DomPlans billing={billing} recommended={recommended} />}>
            <PlansCanvas billing={billing} plans={PRICING.plans} recommended={recommended} renderCard={renderCard} />
          </Suspense>
        ) : (
          <DomPlans billing={billing} recommended={recommended} />
        )}
      </div>

      <div className="ma-section__inner">
        <div className="ma-custom">
          <p>{PRICING.customLine}</p>
          <a
            className="ma-cta-custom"
            href={whatsappLink("Hola! Quiero armar un plan a medida de Mi Agencia")}
            rel="noopener noreferrer"
            target="_blank"
          >
            <WhatsappLogo size={18} />
            <span>Escribinos por WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
