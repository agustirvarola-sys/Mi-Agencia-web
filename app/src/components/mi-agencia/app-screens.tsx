import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  CalendarBlank,
  Car,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  ClockCounterClockwise,
  CurrencyDollar,
  DownloadSimple,
  Eye,
  EyeSlash,
  FileText,
  FolderPlus,
  Hourglass,
  Info,
  MagnifyingGlass,
  Megaphone,
  Minus,
  PencilSimple,
  Phone,
  Plus,
  Printer,
  Receipt,
  Tag,
  UserPlus,
  Users,
  Wrench,
  X,
} from "@phosphor-icons/react";

import { Money, formatNumber, maskDigits, useMoneyHidden } from "./money";
import {
  AGENCY,
  AGENDA,
  CARS,
  CLIENTS,
  EXPENSES_BY_CATEGORY,
  MONTHS,
  PAPERS,
  PAPER_SHORT,
  RECENT_LOADS,
  REVISTA,
  SALES_SEMESTER,
  SALES_YEAR,
  SLOW_MOVERS,
  STATS_PERIODS,
  ZONES,
} from "./demo-data";
import type { StatsPeriod } from "./demo-data";
import type { ScreenProps } from "./app-window";

function ScreenHeader({ title, subtitle }: { title: ReactNode; subtitle: string }) {
  return (
    <header className="ma-s__header">
      <div>
        <h3 className="ma-s__title">{title}</h3>
        <p className="ma-s__subtitle">{subtitle}</p>
      </div>
      <span className="ma-s__date">
        <CalendarBlank size={16} />
        <span className="ma-mono">{AGENCY.today}</span>
      </span>
    </header>
  );
}

/* ── Inicio ─────────────────────────────────────────────────────────────── */

/** Saludo del inicio; "Un día en tu agencia" lo cambia según la hora que muestra. */
export const GreetingContext = createContext("¡Buenas tardes!");

export function InicioScreen({ onNavigate, onDemoAction }: ScreenProps) {
  const greeting = useContext(GreetingContext);
  const [query, setQuery] = useState("Hilux SRV");
  const [miss, setMiss] = useState(false);
  const max = Math.max(...SALES_SEMESTER.map((m) => m.value));

  const search = () => {
    if (query.trim() === "" || query.toLowerCase().includes("hilux")) {
      setMiss(false);
      onNavigate("revista");
    } else {
      setMiss(true);
    }
  };

  return (
    <div className="ma-s">
      <ScreenHeader
        subtitle="Estado del negocio de un vistazo"
        title={
          <>
            Hola, {AGENCY.name} <span aria-hidden="true">👋</span>
          </>
        }
      />
      <section className="ma-s__card ma-home-hero">
        <div className="ma-home-hero__top">
          <div className="ma-home-hero__agency">
            <span className="ma-home-hero__agency-icon">
              <Car size={22} weight="fill" />
            </span>
            <span>
              <strong>{AGENCY.name}</strong>
              <small>Gestión de Agencia</small>
            </span>
          </div>
          <div className="ma-home-hero__greet">
            <p className="ma-home-hero__day">{AGENCY.todayLong}</p>
            <p className="ma-home-hero__hello">{greeting}</p>
            <p className="ma-home-hero__sub">Tenés 3 cosas para hoy.</p>
          </div>
          <div className="ma-home-hero__user">
            <span className="ma-app__avatar">A</span>
            <span>
              {AGENCY.user}
              <small>{AGENCY.role}</small>
            </span>
          </div>
        </div>
        <form
          className="ma-home-search"
          onSubmit={(event) => {
            event.preventDefault();
            search();
          }}
        >
          <label className="ma-field ma-field--grow">
            <span className="ma-visually-hidden">Buscar precio de revista</span>
            <MagnifyingGlass size={18} />
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscá el precio de revista de cualquier auto... (ej: Hilux SRV)"
              type="text"
              value={query}
            />
          </label>
          <span className="ma-field ma-field--year">
            <CalendarBlank size={18} />
            <span>Año</span>
          </span>
          <button className="ma-btn-yellow" type="submit">
            <MagnifyingGlass size={18} weight="bold" /> Ver precio
          </button>
        </form>
        {miss ? (
          <p className="ma-s__hint">En esta demo hay precios de la Hilux. En la app buscás cualquier auto.</p>
        ) : null}
      </section>
      <div className="ma-s__grid-2">
        <section className="ma-s__card">
          <h4 className="ma-s__card-title">
            Para atender hoy <small>Prioridad por vencimiento</small>
          </h4>
          <ul className="ma-agenda">
            {AGENDA.map((item) => (
              <li className="ma-agenda__item" data-kind={item.kind} key={item.text}>
                <span className="ma-agenda__icon">
                  {item.kind === "cuota" ? <CurrencyDollar size={16} /> : null}
                  {item.kind === "entrega" ? <Car size={16} /> : null}
                  {item.kind === "llamada" ? <Phone size={16} /> : null}
                </span>
                <span>
                  <strong>{item.text}</strong>
                  <small>{item.detail}</small>
                </span>
              </li>
            ))}
          </ul>
          <button className="ma-dashed" onClick={() => onDemoAction()} type="button">
            <CalendarBlank size={18} /> <strong>Agendar una tarea</strong>
            <small>Llamar, cobrar, entregar un auto o lo que necesites</small>
          </button>
        </section>
        <section className="ma-s__card">
          <h4 className="ma-s__card-title">Cómo vienen las ventas</h4>
          <p className="ma-s__muted">Evolución de entregas en los últimos 6 meses</p>
          <div className="ma-bars ma-bars--six">
            {SALES_SEMESTER.map((month, index) => (
              <div className="ma-bars__col" data-current={index === SALES_SEMESTER.length - 1 || undefined} key={month.month}>
                <span className="ma-mono ma-bars__value">{month.value}</span>
                <span className="ma-bars__bar" style={{ height: `${(month.value / max) * 100}%` }} />
                <span className="ma-bars__label">{month.month}</span>
              </div>
            ))}
          </div>
          <p className="ma-s__muted ma-s__muted--small">Promedio semestral: 3,7 unidades/mes</p>
        </section>
      </div>
    </div>
  );
}

/* ── Precio de revista (popup sobre Inicio) ─────────────────────────────── */

export function RevistaScreen(props: ScreenProps) {
  const years = [2025, 2024, 2023];
  const [year, setYear] = useState(2025);
  const versions = REVISTA[year] ?? [];
  const { onNavigate } = props;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onNavigate("inicio");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNavigate]);

  const step = (delta: number) => {
    const index = years.indexOf(year);
    const next = years[Math.min(years.length - 1, Math.max(0, index + delta))];
    setYear(next);
  };

  return (
    <div className="ma-modal-host">
      <div aria-hidden="true" className="ma-modal-host__under">
        <InicioScreen {...props} />
      </div>
      <div aria-labelledby="ma-revista-title" aria-modal="false" className="ma-modal" role="dialog">
        <div className="ma-modal__head">
          <span className="ma-modal__icon">
            <Tag size={20} weight="fill" />
          </span>
          <div>
            <p className="ma-modal__title" id="ma-revista-title">
              Toyota Hilux SRV
            </p>
            <p className="ma-modal__sub">Precio de revista · InfoAuto noviembre 2026</p>
          </div>
          <button aria-label="Cerrar" className="ma-icon-btn" onClick={() => onNavigate("inicio")} type="button">
            <X size={18} />
          </button>
        </div>
        <div className="ma-modal__years">
          <button aria-label="Año anterior" className="ma-icon-btn" onClick={() => step(-1)} type="button">
            <CaretLeft size={16} />
          </button>
          {years.map((value) => (
            <button
              aria-pressed={value === year}
              className="ma-chip-year"
              key={value}
              onClick={() => setYear(value)}
              type="button"
            >
              {value}
            </button>
          ))}
          <button aria-label="Año siguiente" className="ma-icon-btn" onClick={() => step(1)} type="button">
            <CaretRight size={16} />
          </button>
        </div>
        <p className="ma-modal__count">
          {versions.length} {versions.length === 1 ? "versión encontrada" : "versiones encontradas"}
        </p>
        <ul className="ma-modal__list">
          {versions.map((item) => (
            <li key={item.version}>
              <span>
                <strong>{item.version}</strong>
                <small>Año {year}</small>
              </span>
              <Money className="ma-mono ma-modal__price" value={item.price} />
            </li>
          ))}
        </ul>
        <div className="ma-modal__foot">
          <button className="ma-btn-outline" onClick={() => onNavigate("inicio")} type="button">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Inventario ─────────────────────────────────────────────────────────── */

const ENTRY_FILTERS = ["Este mes", "Últimos 3 meses", "Este año", "Cualquier fecha"];

export function InventarioScreen({ onOpenCar }: ScreenProps) {
  const [entry, setEntry] = useState("Cualquier fecha");
  return (
    <div className="ma-s ma-inv">
      <ScreenHeader subtitle="Todas las unidades, con su precio y sus días en stock" title="Inventario" />
      <div className="ma-tabs" role="presentation">
        <span className="ma-tab" data-active="true">
          Disponibles <b className="ma-mono">86</b>
        </span>
        <span className="ma-tab">
          Reservados <b className="ma-mono">3</b>
        </span>
        <span className="ma-tab">
          Vendidos <b className="ma-mono">41</b>
        </span>
      </div>
      <div className="ma-s__card ma-inv__filters">
        <div className="ma-inv__chips">
          <span className="ma-inv__filters-label">
            <ClockCounterClockwise size={16} /> Ingresados:
          </span>
          {ENTRY_FILTERS.map((label) => (
            <button
              aria-pressed={entry === label}
              className="ma-chip"
              key={label}
              onClick={() => setEntry(label)}
              type="button"
            >
              {entry === label ? <Check size={14} weight="bold" /> : null}
              {label}
            </button>
          ))}
          <span className="ma-chip ma-chip--static">
            <Hourglass size={14} /> Días en stock
          </span>
          <span className="ma-chip ma-chip--static">
            Ordenar: Más recientes <CaretDown size={12} />
          </span>
        </div>
      </div>
      <p className="ma-inv__status">
        <span className="ma-dot" /> Mostrando 86 autos disponibles · invertido en stock <Money value={1284500000} />
      </p>
      <ul className="ma-inv__list">
        {CARS.map((car, index) => (
          <li className="ma-inv__row" data-row={index} key={car.code}>
            <img alt="" className="ma-inv__thumb" decoding="async" src={car.thumb} />
            <InvInfo car={car} />
            <div className="ma-inv__side">
              <div className="ma-inv__money">
                <Money className="ma-mono ma-inv__price" value={car.price} />
                <span className="ma-badge-ok">
                  <span className="ma-dot" /> Disponible
                </span>
              </div>
              <button className="ma-btn-outline ma-btn-outline--sm ma-inv__open" onClick={() => onOpenCar(index)} type="button">
                Ver ficha <ArrowRight size={14} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Nombre, año y km, y días en stock de una fila del inventario (también la usa la transición). */
export function InvInfo({ car }: { car: (typeof CARS)[number] }) {
  return (
    <div className="ma-inv__info">
      <p className="ma-inv__name">
        {car.brand} {car.model}
      </p>
      <p className="ma-inv__meta">
        <span className="ma-mono">{car.year}</span> · <span className="ma-mono">{car.km}</span>
      </p>
      <p className="ma-inv__entered">
        <ClockCounterClockwise size={14} /> Ingresó el <span className="ma-mono">{car.entered}</span> (hace {car.days} días)
      </p>
    </div>
  );
}

/* ── Ficha del auto ─────────────────────────────────────────────────────── */

export function FichaScreen({ carIndex, onNavigate, onDemoAction }: ScreenProps) {
  const car = CARS[carIndex] ?? CARS[1];
  const [papers, setPapers] = useState<boolean[]>(car.papers);
  useEffect(() => setPapers(car.papers), [car]);

  const done = papers.filter(Boolean).length;
  const missing = PAPER_SHORT.filter((_, index) => !papers[index]);
  const diff = car.price - car.market;
  const pct = ((diff / car.market) * 100).toFixed(1).replace(".", ",");
  const expensesTotal = car.expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="ma-s ma-ficha">
      <button className="ma-back" onClick={() => onNavigate("inventario")} type="button">
        <ArrowLeft size={16} /> Volver al inventario
      </button>
      <div className="ma-ficha__grid">
        <div className="ma-ficha__main">
          <section className="ma-s__card ma-ficha__top">
            <img alt="" className="ma-ficha__photo" decoding="async" loading="lazy" src={car.photo} />
            <div className="ma-ficha__head">
              <span className="ma-badge-ok">
                <span className="ma-dot" /> Disponible para venta
              </span>
              <h3 className="ma-ficha__name">
                {car.brand} {car.model}
              </h3>
              <p className="ma-ficha__year">
                Año <span className="ma-mono">{car.year}</span> · <span className="ma-mono">{car.km}</span>
              </p>
              <p className="ma-ficha__entered">
                <CalendarBlank size={14} /> Ingresó el <span className="ma-mono">{car.entered}</span> ·{" "}
                <span className="ma-mono">{car.days}</span> días en stock
              </p>
            </div>
            <div className="ma-ficha__actions">
              <button className="ma-btn-yellow" onClick={() => onDemoAction()} type="button">
                <Tag size={16} weight="fill" /> Marcar como vendido
              </button>
              <button className="ma-btn-outline" onClick={() => onDemoAction()} type="button">
                <BookmarkSimple size={16} /> Reservar unidad
              </button>
              <button className="ma-btn-outline" onClick={() => onDemoAction()} type="button">
                <Printer size={16} /> Imprimir ficha
              </button>
              <button className="ma-btn-outline" onClick={() => onDemoAction()} type="button">
                <Receipt size={16} /> Cargar un gasto
              </button>
              <button className="ma-btn-outline" onClick={() => onDemoAction()} type="button">
                <PencilSimple size={16} /> Cambiar precio
              </button>
            </div>
          </section>
          <section className="ma-s__card">
            <h4 className="ma-s__card-title">Valuación comercial y precio</h4>
            <p className="ma-s__muted">El valor de referencia contra lo que pedís</p>
            <div className="ma-valuation">
              <div className="ma-valuation__cell" data-tone="market">
                <small>Valor de mercado</small>
                <Money className="ma-mono" value={car.market} />
                <span>Guía de referencia</span>
              </div>
              <div className="ma-valuation__cell">
                <small>Precio de venta al público</small>
                <Money className="ma-mono" value={car.price} />
                <span>Lo que pedís hoy</span>
              </div>
              <div className="ma-valuation__cell" data-tone="diff">
                <small>Diferencial</small>
                <Money className="ma-mono" sign value={diff} />
                <span>{pct}% por encima de la guía</span>
              </div>
            </div>
          </section>
          <section className="ma-s__card">
            <h4 className="ma-s__card-title">
              Gastos de la unidad <small className="ma-mono">{car.code}</small>
            </h4>
            <ul className="ma-expenses">
              {car.expenses.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <Money className="ma-mono" value={item.amount} />
                </li>
              ))}
              <li className="ma-expenses__total">
                <span>Total</span>
                <Money className="ma-mono" value={expensesTotal} />
              </li>
            </ul>
          </section>
        </div>
        <div className="ma-ficha__side">
          <section className="ma-s__card">
            <h4 className="ma-s__card-title">Datos técnicos</h4>
            <p className="ma-s__muted">Lo que dice la ficha de la unidad</p>
            <dl className="ma-specs">
              <dt>Marca</dt>
              <dd className="ma-mono">{car.brand}</dd>
              <dt>Modelo</dt>
              <dd className="ma-mono">{car.model}</dd>
              <dt>Versión</dt>
              <dd className="ma-mono">{car.version}</dd>
              <dt>Año</dt>
              <dd className="ma-mono">{car.year}</dd>
              <dt>Código interno</dt>
              <dd className="ma-mono">{car.code}</dd>
            </dl>
          </section>
          <section className="ma-s__card">
            <div className="ma-papers__head">
              <div>
                <h4 className="ma-s__card-title">Papeles y documentación</h4>
                <p className="ma-s__muted">
                  <span className="ma-mono">{done}</span> de <span className="ma-mono">6</span> puntos resueltos
                </p>
              </div>
              <span className="ma-papers__state" data-ok={done === 6 || undefined}>
                <span className="ma-dot" /> {done === 6 ? "Todo en regla" : "Falta cargar"}
              </span>
            </div>
            <ul className="ma-papers">
              {PAPERS.map((label, index) => (
                <li key={label}>
                  <button
                    aria-pressed={papers[index]}
                    className="ma-papers__item"
                    onClick={() =>
                      setPapers((current) => current.map((value, i) => (i === index ? !value : value)))
                    }
                    type="button"
                  >
                    <span className="ma-papers__check">{papers[index] ? <Check size={12} weight="bold" /> : null}</span>
                    <span>{label}</span>
                    <small>{papers[index] ? "Listo" : index >= 4 ? "Sin revisar" : "Sin cargar"}</small>
                  </button>
                </li>
              ))}
            </ul>
            <p className="ma-papers__note">
              <Info size={16} />
              {missing.length === 0
                ? "Está todo listo para entregar."
                : `Antes de entregar: falta ${missing.join(", ")}.`}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ── Cargar ─────────────────────────────────────────────────────────────── */

export function CargarScreen({ onDemoAction }: ScreenProps) {
  return (
    <div className="ma-s ma-load">
      <ScreenHeader subtitle="Elegí una opción para continuar" title="¿Qué querés cargar?" />
      <div className="ma-load__big">
        <section className="ma-s__card ma-load__card">
          <span className="ma-load__icon ma-load__icon--solid">
            <Plus size={22} weight="bold" />
          </span>
          <h4>Un auto solo</h4>
          <p>Completás los datos de a uno, paso a paso.</p>
          <button className="ma-btn-yellow" onClick={() => onDemoAction()} type="button">
            Comenzar ahora <ArrowRight size={16} weight="bold" />
          </button>
        </section>
        <section className="ma-s__card ma-load__card">
          <span className="ma-load__icon ma-load__icon--solid">
            <FileText size={22} weight="bold" />
          </span>
          <h4>Varios autos de una vez</h4>
          <p>Subí una planilla, un PDF o la foto del cuaderno de inventario.</p>
          <button className="ma-btn-yellow" onClick={() => onDemoAction()} type="button">
            Subir lista <ArrowRight size={16} weight="bold" />
          </button>
        </section>
      </div>
      <div className="ma-load__small">
        {[
          { icon: <Receipt size={18} />, title: "Un gasto", text: "Reparación, lavadero, batería o trámites de gestoría.", cta: "Anotar gasto" },
          { icon: <CheckCircle size={18} />, title: "Una venta", text: "Registrar la entrega y cerrar la operación.", cta: "Cerrar venta" },
          { icon: <Tag size={18} />, title: "Cambiar un precio", text: "Actualizar el valor de venta de una unidad.", cta: "Actualizar" },
        ].map((item) => (
          <section className="ma-s__card ma-load__card ma-load__card--small" key={item.title}>
            <span className="ma-load__icon">{item.icon}</span>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
            <button className="ma-link-yellow" onClick={() => onDemoAction()} type="button">
              {item.cta} <ArrowRight size={14} />
            </button>
          </section>
        ))}
      </div>
      <h4 className="ma-load__recent-title">
        <ClockCounterClockwise size={18} /> Lo último que cargaste
      </h4>
      <ul className="ma-s__card ma-load__recent">
        {RECENT_LOADS.map((item) => (
          <li key={item.name}>
            <span className="ma-load__recent-icon">
              <Car size={16} weight="fill" />
            </span>
            <span>
              <strong>{item.name}</strong>
              <small className="ma-mono">{item.date}</small>
            </span>
            <button className="ma-btn-outline ma-btn-outline--sm" onClick={() => onDemoAction()} type="button">
              Corregir
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Clientes ───────────────────────────────────────────────────────────── */

export function ClientesScreen({ onDemoAction }: ScreenProps) {
  const [tab, setTab] = useState<"todos" | "compraron" | "interesados">("todos");
  const list = tab === "compraron" ? [] : CLIENTS;
  return (
    <div className="ma-s ma-clients">
      <ScreenHeader subtitle="Interesados y compradores, con semáforo crediticio del BCRA" title="Clientes" />
      <div className="ma-clients__bar">
        <div className="ma-field ma-field--search ma-field--grow">
          <MagnifyingGlass size={18} />
          <span>Buscar por nombre, apellido, teléfono o patente...</span>
        </div>
        <button className="ma-btn-yellow" onClick={() => onDemoAction()} type="button">
          <UserPlus size={16} weight="bold" /> Nuevo cliente
        </button>
      </div>
      <div className="ma-tabs">
        {(
          [
            ["todos", "Todos", 3],
            ["compraron", "Compraron", 0],
            ["interesados", "Interesados", 3],
          ] as const
        ).map(([id, label, count]) => (
          <button
            aria-pressed={tab === id}
            className="ma-tab"
            data-active={tab === id || undefined}
            key={id}
            onClick={() => setTab(id)}
            type="button"
          >
            {label} <b className="ma-mono">{count}</b>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="ma-empty">
          <span className="ma-empty__icon">
            <Users size={22} />
          </span>
          <strong>Todavía no hay compras registradas</strong>
          <span>Cuando cierres una venta, el cliente pasa a esta lista.</span>
        </div>
      ) : (
        <ul className="ma-clients__list">
          {list.map((client) => (
            <li className="ma-s__card ma-clients__row" key={client.name}>
              <span className="ma-clients__avatar">{client.initials}</span>
              <span className="ma-clients__who">
                <strong>{client.name}</strong>
                <small>{client.contact}</small>
              </span>
              <span className="ma-clients__interest">
                <small>Interesado en</small>
                <strong>
                  <Car size={14} /> {client.interest}
                </strong>
                <small className="ma-mono">Anotado el {client.date}</small>
              </span>
              <span className="ma-clients__status">
                <span className="ma-semaforo" data-status={client.status}>
                  <span className="ma-dot" /> {client.statusLabel}
                </span>
                <small>{client.check}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── Simulador (funcional) ──────────────────────────────────────────────── */

type System = "frances" | "aleman" | "directo";

const SYSTEMS: { id: System; label: string; hint: string }[] = [
  { id: "frances", label: "Francés", hint: "Cuota fija todos los meses" },
  { id: "aleman", label: "Alemán", hint: "La cuota baja mes a mes" },
  { id: "directo", label: "Directo", hint: "Interés sobre el monto inicial, cuota fija" },
];

export function simulateLoan(amount: number, tna: number, months: number, system: System) {
  const n = Math.max(1, Math.round(months));
  const i = Math.max(0, tna) / 100 / 12;
  if (system === "aleman") {
    const amort = amount / n;
    const first = amort + amount * i;
    const last = amort + amort * i;
    const interest = (i * amount * (n + 1)) / 2;
    return { first, last, total: amount + interest, interest };
  }
  if (system === "directo") {
    const fee = amount / n + amount * i;
    return { first: fee, last: fee, total: fee * n, interest: amount * i * n };
  }
  const fee = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { first: fee, last: fee, total: fee * n, interest: fee * n - amount };
}

export function SimuladorScreen({ onDemoAction }: ScreenProps) {
  const [amount, setAmount] = useState(10000000);
  const [tna, setTna] = useState("72");
  const [months, setMonths] = useState(12);
  const [system, setSystem] = useState<System>("frances");
  const hidden = useMoneyHidden();

  const rate = Number.parseFloat(tna.replace(",", ".")) || 0;
  const result = useMemo(() => simulateLoan(amount, rate, months, system), [amount, rate, months, system]);
  const monthly = (rate / 12).toFixed(1).replace(".", ",");
  const amountText = formatNumber(amount);

  return (
    <div className="ma-s ma-sim">
      <ScreenHeader subtitle="Calculá la cuota para mostrarle al cliente" title="Simulador de financiamiento" />
      <section className="ma-s__card ma-sim__card">
        <label className="ma-sim__label" htmlFor="ma-sim-amount">
          Monto a financiar
        </label>
        <div className="ma-field ma-field--input">
          <span className="ma-mono">$</span>
          <input
            className="ma-mono"
            id="ma-sim-amount"
            inputMode="numeric"
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 11);
              setAmount(digits ? Number.parseInt(digits, 10) : 0);
            }}
            type="text"
            value={hidden ? maskDigits(amountText) : amountText}
          />
        </div>
        <p className="ma-sim__label">Sistema de amortización</p>
        <div className="ma-segmented" role="radiogroup" aria-label="Sistema de amortización">
          {SYSTEMS.map((item) => (
            <button
              aria-checked={system === item.id}
              className="ma-segmented__item"
              key={item.id}
              onClick={() => setSystem(item.id)}
              role="radio"
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="ma-s__muted ma-s__muted--small">{SYSTEMS.find((item) => item.id === system)?.hint}</p>
        <div className="ma-sim__row">
          <div>
            <label className="ma-sim__label" htmlFor="ma-sim-tna">
              Tasa anual (TNA)
            </label>
            <div className="ma-field ma-field--input">
              <input
                className="ma-mono"
                id="ma-sim-tna"
                inputMode="decimal"
                onChange={(event) => setTna(event.target.value.replace(/[^0-9.,]/g, "").slice(0, 6))}
                type="text"
                value={tna}
              />
              <span className="ma-mono">%</span>
            </div>
            <p className="ma-s__muted ma-s__muted--small">
              Mensual: <span className="ma-mono">{monthly}%</span>
            </p>
          </div>
          <div>
            <p className="ma-sim__label" id="ma-sim-months-label">
              Cuotas
            </p>
            <div aria-labelledby="ma-sim-months-label" className="ma-stepper" role="group">
              <button aria-label="Una cuota menos" onClick={() => setMonths((value) => Math.max(1, value - 1))} type="button">
                <Minus size={16} />
              </button>
              <output aria-live="polite" className="ma-mono">
                {months}
              </output>
              <button aria-label="Una cuota más" onClick={() => setMonths((value) => Math.min(72, value + 1))} type="button">
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
        <div className="ma-sim__result">
          <p className="ma-s__muted">{system === "aleman" ? "Primera cuota" : "Cuota mensual"}</p>
          <Money className="ma-sim__fee" value={result.first} />
          {system === "aleman" ? (
            <p className="ma-s__muted ma-s__muted--small">
              Última cuota: <Money className="ma-mono" value={result.last} />
            </p>
          ) : null}
          <div className="ma-sim__totals">
            <span>
              <small>Total a pagar</small>
              <Money className="ma-mono" value={result.total} />
            </span>
            <span>
              <small>Intereses</small>
              <Money className="ma-mono" value={result.interest} />
            </span>
          </div>
        </div>
        <button className="ma-btn-outline" onClick={() => onDemoAction("En la app, esto baja un PDF con el logo de tu agencia.")} type="button">
          <DownloadSimple size={16} /> Descargar PDF
        </button>
        <p className="ma-s__muted ma-s__muted--small">
          Simulación orientativa: no incluye gastos de otorgamiento, seguros ni sellados.
        </p>
      </section>
    </div>
  );
}

/* ── Estadísticas ───────────────────────────────────────────────────────── */

export function EstadisticasScreen(_props: ScreenProps) {
  const [period, setPeriod] = useState<StatsPeriod>("anio");
  const data = STATS_PERIODS[period];
  const maxSales = Math.max(...SALES_YEAR);
  const maxExpense = Math.max(...EXPENSES_BY_CATEGORY.map((item) => item.amount));

  return (
    <div className="ma-s ma-stats">
      <ScreenHeader subtitle="Cómo vienen las ventas, los tiempos y las ganancias" title="Estadísticas" />
      <div className="ma-stats__period">
        <p className="ma-s__muted">
          <CalendarBlank size={14} /> {data.range}
        </p>
        <div className="ma-stats__chips">
          {(Object.keys(STATS_PERIODS) as StatsPeriod[]).map((key) => (
            <button
              aria-pressed={period === key}
              className="ma-chip ma-chip--period"
              key={key}
              onClick={() => setPeriod(key)}
              type="button"
            >
              {STATS_PERIODS[key].label}
            </button>
          ))}
        </div>
      </div>
      <div className="ma-kpis">
        <section className="ma-s__card ma-kpi">
          <small>Vendidos {period === "anio" ? "este año" : period === "mes" ? "este mes" : "en 3 meses"}</small>
          <strong>
            <span className="ma-mono">{data.sold}</span> autos
          </strong>
          <span className="ma-kpi__icon" data-tone="ok">
            <CheckCircle size={16} />
          </span>
        </section>
        <section className="ma-s__card ma-kpi">
          <small>Ganancia</small>
          <Money className="ma-kpi__value" value={data.profit} />
          <span className="ma-kpi__note">Venta menos compra y gastos, en pesos</span>
          <span className="ma-kpi__icon" data-tone="gold">
            <CurrencyDollar size={16} />
          </span>
        </section>
        <section className="ma-s__card ma-kpi">
          <small>Gastos</small>
          <Money className="ma-kpi__value ma-kpi__value--red" value={data.expenses} />
          <span className="ma-kpi__icon" data-tone="red">
            <Receipt size={16} />
          </span>
        </section>
      </div>
      <section className="ma-s__card">
        <h4 className="ma-s__card-title">Ventas por mes</h4>
        <div className="ma-bars ma-bars--twelve">
          {SALES_YEAR.map((value, index) => (
            <div className="ma-bars__col" data-current={index === 11 || undefined} key={MONTHS[index]}>
              <span className="ma-mono ma-bars__value">{value}</span>
              <span className="ma-bars__bar" style={{ height: `${(value / maxSales) * 100}%` }} />
              <span className="ma-bars__label">{MONTHS[index]}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="ma-s__grid-2">
        <section className="ma-s__card">
          <h4 className="ma-s__card-title">En qué se va la plata</h4>
          <p className="ma-s__muted">Gastos del año por categoría</p>
          <ul className="ma-hbars">
            {EXPENSES_BY_CATEGORY.map((item) => (
              <li key={item.label}>
                <span className="ma-hbars__label">{item.label}</span>
                <span className="ma-hbars__track">
                  <span style={{ transform: `scaleX(${item.amount / maxExpense})` }} />
                </span>
                <Money className="ma-mono" value={item.amount} />
              </li>
            ))}
          </ul>
        </section>
        <section className="ma-s__card">
          <h4 className="ma-s__card-title">Autos con más días en stock</h4>
          <p className="ma-s__muted">Para revisar precio o empujar la venta</p>
          <ul className="ma-slow">
            {SLOW_MOVERS.map((item) => (
              <li key={item.code}>
                <span className="ma-mono ma-slow__code">{item.code}</span>
                <span>{item.name}</span>
                <span className="ma-mono ma-slow__days">{item.days} días</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* ── Usuarios y permisos ────────────────────────────────────────────────── */

const ZONE_POSITIONS = [
  { x: 4, y: 6 },
  { x: 58, y: 6 },
  { x: 4, y: 58 },
  { x: 58, y: 58 },
];

export function UsuariosScreen({ onDemoAction }: ScreenProps) {
  const [zones, setZones] = useState(ZONES);
  const people = zones.flatMap((zone) => zone.people);
  const seeing = people.filter((person) => person.seesMoney).length;

  const toggle = (zoneId: string, personId: string) =>
    setZones((current) =>
      current.map((zone) =>
        zone.id !== zoneId
          ? zone
          : {
              ...zone,
              people: zone.people.map((person) =>
                person.id === personId ? { ...person, seesMoney: !person.seesMoney } : person
              ),
            }
      )
    );

  return (
    <div className="ma-s ma-users">
      <ScreenHeader subtitle="Quién usa el sistema y qué ve cada uno" title="Usuarios y permisos" />
      <div className="ma-users__bar">
        <p className="ma-users__summary">
          <span className="ma-mono">{people.length}</span> personas · <span className="ma-mono">{seeing}</span> ven la plata ·{" "}
          <span className="ma-mono">{zones.length}</span> zonas
        </p>
        <button className="ma-btn-outline" onClick={() => onDemoAction()} type="button">
          <FolderPlus size={16} /> Nueva zona
        </button>
        <button className="ma-btn-yellow" onClick={() => onDemoAction()} type="button">
          <UserPlus size={16} weight="bold" /> Nuevo empleado
        </button>
      </div>
      <div className="ma-graph">
        <svg aria-hidden="true" className="ma-graph__lines" preserveAspectRatio="none" viewBox="0 0 100 100">
          {ZONE_POSITIONS.map((pos, index) => (
            <line key={index} x1="50" x2={pos.x + 19} y1="50" y2={pos.y + 14} />
          ))}
          <circle cx="50" cy="50" r="1.4" />
        </svg>
        {zones.map((zone, index) => (
          <section
            className="ma-graph__zone"
            key={zone.id}
            style={{ left: `${ZONE_POSITIONS[index].x}%`, top: `${ZONE_POSITIONS[index].y}%` }}
          >
            <header>
              <span className="ma-graph__zone-icon">
                {zone.icon === "admin" ? <FileText size={14} /> : null}
                {zone.icon === "ventas" ? <Car size={14} /> : null}
                {zone.icon === "taller" ? <Wrench size={14} /> : null}
                {zone.icon === "marketing" ? <Megaphone size={14} /> : null}
              </span>
              <strong>{zone.name}</strong>
              <span className="ma-mono">{zone.people.length}</span>
            </header>
            {zone.people.map((person) => (
              <button
                aria-pressed={person.seesMoney}
                className="ma-graph__person"
                key={person.id}
                onClick={() => toggle(zone.id, person.id)}
                title={person.seesMoney ? "Ve la plata. Clic para ocultársela." : "No ve la plata. Clic para mostrársela."}
                type="button"
              >
                <span className="ma-graph__initial">{person.name[0]}</span>
                <span>
                  {person.name}
                  <small>{person.role}</small>
                </span>
                {person.seesMoney ? <Eye size={16} /> : <EyeSlash size={16} />}
              </button>
            ))}
          </section>
        ))}
      </div>
      <p className="ma-s__muted ma-s__muted--small ma-users__legend">
        <Eye size={14} /> ve la plata · tocá a cada persona para cambiarlo
      </p>
    </div>
  );
}
