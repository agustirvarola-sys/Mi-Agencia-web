/* Datos de ejemplo para la demo navegable (sin datos personales). */

export type ScreenId =
  | "inicio"
  | "inventario"
  | "ficha"
  | "revista"
  | "cargar"
  | "clientes"
  | "simulador"
  | "estadisticas"
  | "usuarios";

export const AGENCY = {
  name: "Automotores Centro",
  user: "Admin",
  role: "Administrador",
  today: "09/12/2026",
  todayLong: "Miércoles 9 de diciembre",
};

export interface DemoCar {
  code: string;
  brand: string;
  model: string;
  version: string;
  year: number;
  km: string;
  price: number;
  market: number;
  entered: string;
  days: number;
  thumb: string;
  /** Recorte exacto del box en el último frame del film (para la transición). */
  box: string;
  photo: string;
  expenses: { label: string; amount: number }[];
  papers: boolean[];
}

/** Mismo orden que los boxes del film: hatchback arriba, sedán al medio, pickup abajo. */
export const CARS: DemoCar[] = [
  {
    code: "V011",
    brand: "Chevrolet",
    model: "Onix Joy",
    version: "1.4 LS MT",
    year: 2019,
    km: "68.000 km",
    price: 13500000,
    market: 11950000,
    entered: "12/11/2026",
    days: 27,
    thumb: "/assets/cars/hatchback.jpg",
    box: "/assets/cars/hatchback-box.jpg",
    photo: "/assets/cars/hatchback.jpg",
    expenses: [
      { label: "Lavadero", amount: 35000 },
      { label: "Gestoría", amount: 120000 },
    ],
    papers: [true, true, true, true, false, true],
  },
  {
    code: "V014",
    brand: "Fiat",
    model: "Cronos",
    version: "1.3 Drive GSE",
    year: 2025,
    km: "17.000 km",
    price: 30000000,
    market: 23167224,
    entered: "27/10/2026",
    days: 43,
    thumb: "/assets/cars/sedan.jpg",
    box: "/assets/cars/sedan-box.jpg",
    photo: "/assets/cars/sedan-ficha.jpg",
    expenses: [
      { label: "Batería", amount: 180000 },
      { label: "Lavadero", amount: 35000 },
      { label: "Gestoría", amount: 120000 },
    ],
    papers: [true, true, false, false, true, false],
  },
  {
    code: "V009",
    brand: "Ford",
    model: "Ranger",
    version: "3.2 XLT 4x4 AT",
    year: 2023,
    km: "54.000 km",
    price: 52000000,
    market: 47800000,
    entered: "02/09/2026",
    days: 98,
    thumb: "/assets/cars/pickup.jpg",
    box: "/assets/cars/pickup-box.jpg",
    photo: "/assets/cars/pickup.jpg",
    expenses: [
      { label: "Reparación", amount: 640000 },
      { label: "Neumáticos", amount: 520000 },
    ],
    papers: [true, true, true, true, true, true],
  },
];

export const PAPERS = [
  "Título del automotor",
  "Cédula de identificación",
  "Verificación técnica (VTV)",
  "Informe de dominio",
  "Deuda de patentes",
  "Multas e infracciones",
];

export const PAPER_SHORT = ["el título", "la cédula", "la VTV", "el informe de dominio", "revisar patentes", "revisar multas"];

export const AGENDA = [
  { kind: "cuota", text: "Cobrar cuota 4 de 12", detail: "Ford Ranger · vence hoy" },
  { kind: "entrega", text: "Entregar Chevrolet Onix Joy", detail: "Hoy · 17:00" },
  { kind: "llamada", text: "Llamar al interesado en el Cronos", detail: "Pidió precio de contado" },
];

export const SALES_SEMESTER = [
  { month: "Jul", value: 3 },
  { month: "Ago", value: 5 },
  { month: "Sept", value: 4 },
  { month: "Oct", value: 5 },
  { month: "Nov", value: 3 },
  { month: "Dic", value: 2 },
];

export const SALES_YEAR = [2, 3, 4, 3, 4, 3, 3, 5, 4, 5, 3, 2];
export const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export const STATS_PERIODS = {
  mes: { label: "Este mes", range: "Del 1 al 9 de diciembre de 2026", sold: 2, profit: 4750000, expenses: 410000 },
  trimestre: { label: "Últimos 3 meses", range: "Del 1 de octubre al 9 de diciembre de 2026", sold: 10, profit: 23500000, expenses: 2480000 },
  anio: { label: "Este año", range: "Del 1 de enero al 9 de diciembre de 2026", sold: 41, profit: 96400000, expenses: 8950000 },
} as const;

export type StatsPeriod = keyof typeof STATS_PERIODS;

export const EXPENSES_BY_CATEGORY = [
  { label: "Reparación", amount: 3420000 },
  { label: "Gestoría", amount: 2180000 },
  { label: "Batería y neumáticos", amount: 1380000 },
  { label: "Lavadero", amount: 1150000 },
  { label: "Publicidad", amount: 820000 },
];

export const SLOW_MOVERS = [
  { name: "Ford Ranger 2023", code: "V009", days: 98 },
  { name: "Peugeot 208 2015", code: "V004", days: 87 },
  { name: "Fiat Cronos 2025", code: "V014", days: 43 },
];

export const REVISTA: Record<number, { version: string; price: number }[]> = {
  2025: [
    { version: "HILUX 2.8 SRV 4X2 TDI MT", price: 52300000 },
    { version: "HILUX 2.8 SRV 4X4 TDI AT", price: 58900000 },
    { version: "HILUX 2.8 SRV CUERO 4X4 TDI AT", price: 61400000 },
  ],
  2024: [
    { version: "HILUX 2.8 SRV 4X2 TDI MT", price: 47600000 },
    { version: "HILUX 2.8 SRV 4X4 TDI AT", price: 53200000 },
  ],
  2023: [
    { version: "HILUX 2.8 SRV 4X2 TDI MT", price: 43100000 },
    { version: "HILUX 2.8 SRV 4X4 TDI AT", price: 48700000 },
  ],
};

export const RECENT_LOADS = [
  { name: "Ford Ranger", date: "27/10/2026" },
  { name: "Fiat Cronos", date: "27/10/2026" },
  { name: "Chevrolet Onix Joy", date: "12/11/2026" },
];

export const CLIENTS = [
  { initials: "MP", name: "Marcela P.", contact: "Celular cargado", interest: "V014 · Fiat Cronos", date: "15/11/2026", status: "ok", statusLabel: "Situación 1", check: "Consulta del 01/12/2026" },
  { initials: "JI", name: "Jorge I.", contact: "Celular cargado", interest: "V009 · Ford Ranger", date: "18/11/2026", status: "warn", statusLabel: "Situación 2", check: "Consulta del 20/11/2026" },
  { initials: "CR", name: "Carla R.", contact: "Sin datos de contacto", interest: "Todavía sin unidad definida", date: "02/12/2026", status: "none", statusLabel: "Sin evaluación", check: "Sin consulta" },
] as const;

export interface DemoPerson {
  id: string;
  name: string;
  role: string;
  seesMoney: boolean;
}

export const ZONES: { id: string; name: string; icon: "admin" | "ventas" | "taller" | "marketing"; people: DemoPerson[] }[] = [
  { id: "admin", name: "Administración", icon: "admin", people: [{ id: "p1", name: "Laura", role: "Dueña", seesMoney: true }] },
  { id: "ventas", name: "Ventas", icon: "ventas", people: [{ id: "p2", name: "Martín", role: "Vendedor", seesMoney: true }] },
  { id: "taller", name: "Taller", icon: "taller", people: [{ id: "p3", name: "Nico", role: "Mecánico", seesMoney: false }] },
  { id: "marketing", name: "Marketing", icon: "marketing", people: [{ id: "p4", name: "Sofía", role: "Redes", seesMoney: false }] },
];

/** Secciones de la lista "Recorré la app" (sincronizadas con el menú de la ventana). */
export const TOUR: { id: ScreenId; label: string }[] = [
  { id: "inicio", label: "Inicio" },
  { id: "inventario", label: "Inventario" },
  { id: "ficha", label: "Ficha de cada auto" },
  { id: "revista", label: "Precio de revista" },
  { id: "cargar", label: "Cargar autos" },
  { id: "simulador", label: "Simulador de cuotas" },
  { id: "estadisticas", label: "Estadísticas" },
  { id: "usuarios", label: "Usuarios y permisos" },
];
