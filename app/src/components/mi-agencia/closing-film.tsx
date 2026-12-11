import { useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise } from "@phosphor-icons/react";

import { HeroActions } from "./chapter-extras";
import { useReducedMotion } from "./use-reduced-motion";

/*
 * Cierre de cine antes del pie: cuando la sección se ve bien, el video
 * (Higgsfield) se reproduce una vez solo, de punta a punta; no depende del
 * scroll. Termina con "Tu agencia, en orden." y el botón de descarga.
 * Con reduced motion se ve el último cuadro quieto con el texto.
 */

const CLOSING_VIDEO = "/assets/world/closing.mp4";
const CLOSING_VIDEO_MOBILE = "/assets/world/closing-mobile.mp4";
const CLOSING_POSTER = "/assets/world/closing-poster.jpg";
const CLOSING_FINAL = "/assets/world/closing-final.jpg";
const TEXT_LEAD = 2.4; // segundos antes del final en que aparece el texto

type Phase = "idle" | "playing" | "done";

export function ClosingFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [showText, setShowText] = useState(false);
  const [still, setStill] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;
    const setBoth = (next: Phase) => {
      phaseRef.current = next;
      setPhase(next);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mobile = window.matchMedia("(max-width: 760px)").matches;
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      video.src = mobile ? CLOSING_VIDEO_MOBILE : CLOSING_VIDEO;
      video.preload = "auto";
      video.load();
    };

    const start = () => {
      load();
      setBoth("playing");
      video.play().catch(() => {
        // Si el navegador no deja reproducir, mostramos el cuadro final.
        setStill(true);
        setShowText(true);
        setBoth("done");
      });
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) load();
      },
      { rootMargin: "900px 0px" }
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        const enough = entry.intersectionRatio >= 0.55;
        if (enough && phaseRef.current === "idle") start();
        else if (enough && phaseRef.current === "playing" && video.paused) void video.play().catch(() => undefined);
        else if (!entry.isIntersecting && phaseRef.current === "playing") video.pause();
      },
      { threshold: [0, 0.55, 0.75] }
    );

    const onTime = () => {
      if (Number.isFinite(video.duration) && video.currentTime >= video.duration - TEXT_LEAD) setShowText(true);
    };
    const onEnded = () => {
      setShowText(true);
      setBoth("done");
    };
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("ended", onEnded);
    near.observe(section);
    seen.observe(section);
    return () => {
      near.disconnect();
      seen.disconnect();
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("ended", onEnded);
    };
  }, []);

  const replay = () => {
    const video = videoRef.current;
    if (!video) return;
    setShowText(false);
    phaseRef.current = "playing";
    setPhase("playing");
    video.currentTime = 0;
    void video.play().catch(() => {
      setShowText(true);
      phaseRef.current = "done";
      setPhase("done");
    });
  };

  return (
    <section
      aria-labelledby="ma-closing-title"
      className="ma-closing"
      data-phase={reduced ? "done" : phase}
      data-still={still || reduced || undefined}
      data-text={showText || reduced || undefined}
      ref={sectionRef}
    >
      <div aria-hidden="true" className="ma-closing__media">
        <img alt="" className="ma-closing__still" decoding="async" loading="lazy" src={CLOSING_FINAL} />
        <video
          className="ma-closing__video"
          muted
          playsInline
          poster={CLOSING_POSTER}
          preload="none"
          ref={videoRef}
          tabIndex={-1}
        />
        <div className="ma-closing__shade" />
      </div>
      <div className="ma-closing__copy">
        <h2 className="ma-closing__title" id="ma-closing-title">
          Tu agencia, en orden.
        </h2>
        <p className="ma-closing__body">Descargala, cargá tu stock y empezá hoy.</p>
        <HeroActions />
      </div>
      {phase === "done" && !still && !reduced ? (
        <button aria-label="Ver el cierre de nuevo" className="ma-closing__replay" onClick={replay} type="button">
          <ArrowCounterClockwise size={15} weight="bold" />
          <span>Ver de nuevo</span>
        </button>
      ) : null}
    </section>
  );
}
