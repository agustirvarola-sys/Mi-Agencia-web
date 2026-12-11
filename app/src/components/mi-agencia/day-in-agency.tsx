import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise, Pause, Play } from "@phosphor-icons/react";

import { AppWindow } from "./app-window";
import { GreetingContext } from "./app-screens";
import type { ScreenId } from "./demo-data";
import { GoldTitle } from "./gold-lines";
import { useReducedMotion } from "./use-reduced-motion";

/*
 * "Un día en tu agencia": la ventana de la app recorre cinco momentos del día
 * mientras el reloj dorado avanza y la agencia de fondo cambia de luz. Es una
 * animación con tiempo propio: arranca sola cuando la sección se ve bien,
 * se pausa si sale de pantalla y nunca depende de cuánto scrolleás.
 * Si tocás la app, la animación se pausa y la ventana queda para que la uses.
 */

interface Moment {
  minutes: number;
  screen: ScreenId;
  scene: number;
  label: string;
  title: string;
  text: string;
}

const MOMENTS: Moment[] = [
  {
    minutes: 8 * 60,
    screen: "inicio",
    scene: 0,
    label: "Apertura",
    title: "Abrís la agencia.",
    text: "En el inicio ves cómo está el negocio: stock, papeles y pendientes.",
  },
  {
    minutes: 10 * 60,
    screen: "cargar",
    scene: 0,
    label: "Entra un auto",
    title: "Entra un auto.",
    text: "Lo cargás con fotos, papeles y precio, sin planillas.",
  },
  {
    minutes: 12 * 60 + 30,
    screen: "revista",
    scene: 1,
    label: "Consulta",
    title: "Llega una consulta.",
    text: "Comparás con el precio de revista y respondés con números.",
  },
  {
    minutes: 16 * 60,
    screen: "simulador",
    scene: 2,
    label: "Venta",
    title: "Se cierra una venta.",
    text: "Simulás la cuota y se la mostrás al cliente en el momento.",
  },
  {
    minutes: 19 * 60 + 30,
    screen: "estadisticas",
    scene: 3,
    label: "Cierre",
    title: "Bajás la persiana.",
    text: "Ves cómo vinieron las ventas, los tiempos y las ganancias.",
  },
];

/** La misma agencia a cuatro horas del día (Higgsfield), oscurecida y desenfocada. */
const SCENES = [
  "/assets/world/day-morning.jpg",
  "/assets/world/day-noon.jpg",
  "/assets/world/day-afternoon.jpg",
  "/assets/world/day-night.jpg",
];

const HOLD = 4800; // ms que se queda cada momento
const SPIN = 1150; // ms que tardan las agujas en avanzar al momento siguiente

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function formatTime(minutes: number) {
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type Status = "idle" | "playing" | "paused" | "done";

export function DayInAgency() {
  const [index, setIndex] = useState(0);
  const [screen, setScreen] = useState<ScreenId>(MOMENTS[0].screen);
  const [carIndex, setCarIndex] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const reduced = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const hourRef = useRef<SVGLineElement>(null);
  const minuteRef = useRef<SVGLineElement>(null);
  const digitsRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const statusRef = useRef<Status>("idle");
  const indexRef = useRef(0);
  const inView = useRef(false);
  const elapsed = useRef(0);
  const wake = useRef<() => void>(() => undefined);
  const clock = useRef({ from: MOMENTS[0].minutes, to: MOMENTS[0].minutes, t: SPIN, dur: SPIN, now: MOMENTS[0].minutes });

  const setStatusBoth = useCallback((next: Status) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const paintClock = useCallback((minutes: number) => {
    const hour = ((minutes / 60) % 12) * 30;
    const minute = (minutes % 60) * 6;
    hourRef.current?.setAttribute("transform", `rotate(${hour.toFixed(2)} 60 60)`);
    minuteRef.current?.setAttribute("transform", `rotate(${minute.toFixed(2)} 60 60)`);
    if (digitsRef.current) digitsRef.current.textContent = formatTime(minutes);
  }, []);

  const goTo = useCallback(
    (next: number, animate = true) => {
      const moment = MOMENTS[next];
      indexRef.current = next;
      elapsed.current = 0;
      setIndex(next);
      setScreen(moment.screen);
      const from = clock.current.now;
      const to = moment.minutes;
      // Hacia adelante avanzan; si elegís una hora anterior, el reloj rebobina.
      // Los saltos largos duran un poco más para que no sea un manchón.
      const dur = Math.min(2200, Math.max(SPIN, (Math.abs(to - from) / 60) * 330));
      clock.current = { from, to, t: animate ? 0 : dur, dur, now: animate ? from : to };
      if (!animate) paintClock(to);
      if (barRef.current) barRef.current.style.transform = "scaleX(0)";
    },
    [paintClock]
  );

  // Arranca cuando se ve casi la mitad de la sección; se pausa si sale.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion()) {
      paintClock(MOMENTS[0].minutes);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.intersectionRatio >= 0.45;
        if (entry.isIntersecting) wake.current();
        if (inView.current && statusRef.current === "idle") {
          goTo(0, false);
          setStatusBoth("playing");
        }
      },
      { threshold: [0, 0.45, 0.6] }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [goTo, paintClock, setStatusBoth]);

  // Reloj de la animación: un solo requestAnimationFrame, sin re-render por
  // frame. Se duerme cuando la sección no se ve y no hay agujas en movimiento.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!inView.current && clock.current.t >= clock.current.dur) {
        raf = 0;
        return;
      }
      const dt = Math.min(64, now - last);
      last = now;
      const c = clock.current;
      if (c.t < c.dur) {
        c.t = Math.min(c.dur, c.t + dt);
        c.now = c.from + (c.to - c.from) * easeInOut(c.t / c.dur);
        paintClock(c.now);
      }
      if (statusRef.current === "playing" && inView.current) {
        elapsed.current += dt;
        if (barRef.current) barRef.current.style.transform = `scaleX(${clamp(elapsed.current / HOLD).toFixed(4)})`;
        if (elapsed.current >= HOLD) {
          const next = indexRef.current + 1;
          if (next < MOMENTS.length) goTo(next);
          else setStatusBoth("done");
        }
      }
      raf = requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    paintClock(clock.current.now);
    wake.current();
    return () => {
      cancelAnimationFrame(raf);
      wake.current = () => undefined;
    };
  }, [goTo, paintClock, setStatusBoth]);

  // En el celular los momentos van en una fila que se desliza: el activo queda a la vista.
  useEffect(() => {
    const list = tabsRef.current;
    const tab = list?.children[index] as HTMLElement | undefined;
    if (!list || !tab || list.scrollWidth <= list.clientWidth + 1) return;
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ behavior: prefersReducedMotion() ? "auto" : "smooth", left: Math.max(0, left) });
  }, [index]);

  const pickMoment = (next: number) => {
    goTo(next, !reduced);
    wake.current();
    if (!reduced) setStatusBoth("playing");
  };

  const toggle = () => {
    if (status === "done" || status === "idle") {
      goTo(0);
      setStatusBoth("playing");
    } else if (status === "playing") {
      setStatusBoth("paused");
    } else {
      setStatusBoth("playing");
    }
  };

  const takeOver = () => {
    if (statusRef.current === "playing") setStatusBoth("paused");
  };

  const moment = MOMENTS[index];

  return (
    <section aria-labelledby="ma-day-title" className="ma-day" data-status={status} id="un-dia" ref={sectionRef}>
      <div aria-hidden="true" className="ma-day__scenes">
        {SCENES.map((src, sceneIndex) => (
          <img
            alt=""
            className="ma-day__scene"
            data-on={sceneIndex === moment.scene || undefined}
            decoding="async"
            key={src}
            loading="lazy"
            src={src}
          />
        ))}
      </div>

      <div className="ma-day__inner">
        <header className="ma-day__head">
          <p className="ma-eyebrow">Un día en tu agencia</p>
          <GoldTitle className="ma-section__title ma-day__title" id="ma-day-title">
            De la apertura al cierre, en una sola app.
          </GoldTitle>
        </header>

        <div className="ma-day__grid">
          <div className="ma-day__side">
            <div aria-hidden="true" className="ma-day__clock">
              <svg className="ma-clock" viewBox="0 0 120 120">
                <defs>
                  <radialGradient cx="50%" cy="38%" id="ma-clock-face" r="70%">
                    <stop offset="0%" stopColor="#1b1a17" />
                    <stop offset="100%" stopColor="#070707" />
                  </radialGradient>
                </defs>
                <circle className="ma-clock__face" cx="60" cy="60" fill="url(#ma-clock-face)" r="55" />
                <circle className="ma-clock__rim" cx="60" cy="60" r="55" />
                {Array.from({ length: 60 }, (_, tick) => {
                  const major = tick % 5 === 0;
                  return (
                    <line
                      className={major ? "ma-clock__tick ma-clock__tick--major" : "ma-clock__tick"}
                      key={tick}
                      transform={`rotate(${tick * 6} 60 60)`}
                      x1="60"
                      x2="60"
                      y1={major ? 10 : 11}
                      y2={major ? 18 : 14}
                    />
                  );
                })}
                <line className="ma-clock__hour" ref={hourRef} transform="rotate(240 60 60)" x1="60" x2="60" y1="66" y2="34" />
                <line className="ma-clock__minute" ref={minuteRef} x1="60" x2="60" y1="68" y2="19" />
                <circle className="ma-clock__pin" cx="60" cy="60" r="3.4" />
              </svg>
              <span className="ma-day__time ma-mono" ref={digitsRef}>
                {formatTime(MOMENTS[0].minutes)}
              </span>
            </div>

            <div className="ma-day__caption" key={index}>
              <h3>{moment.title}</h3>
              <p>{moment.text}</p>
            </div>

            <div aria-label="Momentos del día" className="ma-day__tabs" ref={tabsRef} role="tablist">
              {MOMENTS.map((item, itemIndex) => (
                <button
                  aria-controls="ma-day-panel"
                  aria-selected={itemIndex === index}
                  className="ma-day__tab"
                  data-past={itemIndex < index || undefined}
                  id={`ma-day-tab-${itemIndex}`}
                  key={item.label}
                  onClick={() => pickMoment(itemIndex)}
                  role="tab"
                  type="button"
                >
                  <span className="ma-mono">{formatTime(item.minutes)}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {reduced ? null : (
              <div className="ma-day__controls">
                <button
                  aria-label={status === "playing" ? "Pausar el recorrido" : status === "done" ? "Ver el día de nuevo" : "Seguir el recorrido"}
                  className="ma-day__play"
                  onClick={toggle}
                  type="button"
                >
                  {status === "playing" ? (
                    <Pause size={15} weight="fill" />
                  ) : status === "done" ? (
                    <ArrowCounterClockwise size={15} weight="bold" />
                  ) : (
                    <Play size={15} weight="fill" />
                  )}
                  <span>{status === "playing" ? "Pausar" : status === "done" ? "Ver de nuevo" : "Seguir"}</span>
                </button>
                <span aria-hidden="true" className="ma-day__bar">
                  <span ref={barRef} />
                </span>
              </div>
            )}
          </div>

          <div className="ma-day__stage" onKeyDownCapture={takeOver} onPointerDownCapture={takeOver}>
            <div className="ma-day__window">
              <div aria-hidden="true" className="ma-day__bezel" />
              <div className="ma-day__app">
                <GreetingContext.Provider value={moment.minutes < 12 * 60 ? "¡Buen día!" : moment.minutes < 20 * 60 ? "¡Buenas tardes!" : "¡Buenas noches!"}>
                <AppWindow
                  carIndex={carIndex}
                  labelledBy={`ma-day-tab-${index}`}
                  onNavigate={(id) => {
                    takeOver();
                    setScreen(id);
                  }}
                  onOpenCar={(car) => {
                    takeOver();
                    setCarIndex(car);
                    setScreen("ficha");
                  }}
                  panelId="ma-day-panel"
                  screen={screen}
                />
                </GreetingContext.Provider>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
