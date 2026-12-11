import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import {
  Calculator,
  Car,
  ChartLineUp,
  CheckCircle,
  House,
  Minus,
  PlusCircle,
  SignOut,
  Square,
  Sun,
  Users,
  UsersThree,
  X,
} from "@phosphor-icons/react";

import { LogoMark, Wordmark } from "./brand";
import { AGENCY } from "./demo-data";
import type { ScreenId } from "./demo-data";
import {
  CargarScreen,
  ClientesScreen,
  EstadisticasScreen,
  FichaScreen,
  InicioScreen,
  InventarioScreen,
  RevistaScreen,
  SimuladorScreen,
  UsuariosScreen,
} from "./app-screens";

type IconType = ComponentType<{ size?: number; weight?: "regular" | "bold" | "fill" | "duotone" | "light" | "thin" }>;

interface SideItem {
  label: string;
  icon: IconType;
  target: ScreenId | null;
  activeFor: ScreenId[];
}

const MAIN_ITEMS: SideItem[] = [
  { label: "Inicio", icon: House, target: "inicio", activeFor: ["inicio", "revista"] },
  { label: "Autos", icon: Car, target: "inventario", activeFor: ["inventario", "ficha"] },
  { label: "Cargar", icon: PlusCircle, target: "cargar", activeFor: ["cargar"] },
  { label: "Clientes", icon: Users, target: "clientes", activeFor: ["clientes"] },
];

const BUSINESS_ITEMS: SideItem[] = [
  { label: "Estadísticas", icon: ChartLineUp, target: "estadisticas", activeFor: ["estadisticas"] },
  { label: "Ventas", icon: CheckCircle, target: null, activeFor: [] },
  { label: "Simulador", icon: Calculator, target: "simulador", activeFor: ["simulador"] },
  { label: "Usuarios y permisos", icon: UsersThree, target: "usuarios", activeFor: ["usuarios"] },
];

export interface ScreenProps {
  onNavigate: (id: ScreenId) => void;
  onOpenCar: (index: number) => void;
  onDemoAction: (message?: string) => void;
  carIndex: number;
}

interface AppWindowProps {
  screen: ScreenId;
  carIndex: number;
  onNavigate: (id: ScreenId) => void;
  onOpenCar: (index: number) => void;
  panelId: string;
  labelledBy?: string;
}

const DEFAULT_NOTE = "Esto lo hacés en la app. Descargala y probalo con tus autos.";

export function AppWindow({ screen, carIndex, onNavigate, onOpenCar, panelId, labelledBy }: AppWindowProps) {
  const [note, setNote] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const onDemoAction = useCallback((message?: string) => {
    setNote(message ?? DEFAULT_NOTE);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(null), 2800);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const mainRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [screen]);

  const screenProps: ScreenProps = { onNavigate, onOpenCar, onDemoAction, carIndex };

  return (
    <div className="ma-app" data-screen={screen}>
      <div className="ma-app__titlebar">
        <span className="ma-app__title">
          <LogoMark size={14} /> Mi Agencia
        </span>
        <span aria-hidden="true" className="ma-app__controls">
          <Minus size={12} />
          <Square size={11} />
          <X size={12} />
        </span>
      </div>
      <div className="ma-app__body">
        <aside className="ma-app__sidebar">
          <div className="ma-app__brand">
            <LogoMark size={38} />
            <div>
              <Wordmark />
              <small>{AGENCY.name}</small>
            </div>
          </div>
          <nav aria-label="Menú de la app" className="ma-app__nav" data-lenis-prevent="">
            {MAIN_ITEMS.map((item) => (
              <SideButton item={item} key={item.label} onDemoAction={onDemoAction} onNavigate={onNavigate} screen={screen} />
            ))}
            <p className="ma-app__group">Mi negocio</p>
            {BUSINESS_ITEMS.map((item) => (
              <SideButton item={item} key={item.label} onDemoAction={onDemoAction} onNavigate={onNavigate} screen={screen} />
            ))}
          </nav>
          <div className="ma-app__user">
            <span className="ma-app__avatar">A</span>
            <span className="ma-app__user-name">
              {AGENCY.user}
              <small>admin</small>
            </span>
            <Sun size={18} />
            <SignOut size={18} />
          </div>
        </aside>
        <div
          aria-labelledby={labelledBy}
          className="ma-app__main"
          data-lenis-prevent=""
          id={panelId}
          ref={mainRef}
          role="tabpanel"
          tabIndex={0}
        >
          <div className="ma-app__screen" key={screen}>
            {screen === "inicio" ? <InicioScreen {...screenProps} /> : null}
            {screen === "revista" ? <RevistaScreen {...screenProps} /> : null}
            {screen === "inventario" ? <InventarioScreen {...screenProps} /> : null}
            {screen === "ficha" ? <FichaScreen {...screenProps} /> : null}
            {screen === "cargar" ? <CargarScreen {...screenProps} /> : null}
            {screen === "clientes" ? <ClientesScreen {...screenProps} /> : null}
            {screen === "simulador" ? <SimuladorScreen {...screenProps} /> : null}
            {screen === "estadisticas" ? <EstadisticasScreen {...screenProps} /> : null}
            {screen === "usuarios" ? <UsuariosScreen {...screenProps} /> : null}
          </div>
          <p aria-live="polite" className="ma-app__note" data-show={note ? "true" : undefined}>
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}

function SideButton({
  item,
  screen,
  onNavigate,
  onDemoAction,
}: {
  item: SideItem;
  screen: ScreenId;
  onNavigate: (id: ScreenId) => void;
  onDemoAction: (message?: string) => void;
}) {
  const Icon = item.icon;
  const active = item.activeFor.includes(screen);
  return (
    <button
      aria-current={active ? "page" : undefined}
      className="ma-app__side-item"
      data-muted={item.target ? undefined : "true"}
      onClick={() => {
        if (item.target) onNavigate(item.target);
        else onDemoAction("Ventas: las ventas registradas, para corregirlas o anularlas. Está en la app.");
      }}
      type="button"
    >
      <Icon size={20} weight={active ? "bold" : "regular"} />
      <span>{item.label}</span>
    </button>
  );
}
