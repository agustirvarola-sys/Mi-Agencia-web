/**
 * Configuración editable de la landing de Mi Agencia.
 * Lo que cambia seguido está acá: descarga, versión, peso, contacto y precios.
 */

// ── Descarga ──────────────────────────────────────────────────────────────
// Mientras DOWNLOAD_URL esté vacío, el botón abre WhatsApp y no se muestran
// ni la versión ni el peso.

// PEGAR ACÁ EL LINK DE DESCARGA
export const DOWNLOAD_URL: string = "";

// PEGAR ACÁ LA VERSIÓN
export const APP_VERSION: string = "";

// PEGAR ACÁ EL PESO
export const APP_SIZE_MB: string | number = "";

/** Dirección pública del sitio (canonical y og:url). Cambiala si lo alojás en otro dominio. */
export const SITE_URL = "https://miagencia-erp.higgsfield.app/";

/** Color de fondo de la marca (barra del navegador en celulares). */
export const THEME_COLOR = "#050505";

// ── Contacto ──────────────────────────────────────────────────────────────
export const CONTACT = {
  email: "rivarolaagustin842@gmail.com",
  whatsappDisplay: "261 270-0277",
  whatsappNumber: "5492612700277",
  defaultMessage: "Hola! Quiero saber más de Mi Agencia",
  downloadMessage: "Hola! Quiero descargar Mi Agencia",
} as const;

export function whatsappLink(message: string = CONTACT.defaultMessage) {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function hasDownload() {
  return DOWNLOAD_URL.trim().length > 0;
}

// ── Precios (de referencia, en dólares) ─────────────────────────────────
// Editá montos, textos y límites acá: todo el sitio (losas 3D y
// recomendador del slider) lee de este objeto.
export type PlanId = "inicial" | "profesional" | "concesionaria";
export type Vehicle = "hatchback" | "sedan" | "pickup";

export interface Plan {
  id: PlanId;
  name: string;
  vehicle: Vehicle;
  /** Precio mensual pagando mes a mes. */
  monthly: number;
  /** Precio por mes pagando el año (anual = 2 meses gratis). */
  annualMonthly: number;
  tagline: string;
  badge?: string;
  /** Hasta cuántos autos en stock recomienda este plan (null = sin tope). */
  maxStock: number | null;
  features: string[];
}

export const PRICING = {
  currency: "USD",
  annualNote: "2 meses gratis",
  plans: [
    {
      id: "inicial",
      name: "Inicial",
      vehicle: "hatchback",
      monthly: 100,
      annualMonthly: 83,
      tagline: "Para la agencia que arranca.",
      maxStock: 40,
      features: [
        "Hasta 40 autos en stock",
        "2 usuarios",
        "150 consultas de precio de revista por mes",
        "10 informes crediticios por mes",
        "Carga de autos de a uno o por planilla Excel",
        "Simulador de cuotas con PDF y ficha imprimible",
        "Estadísticas del mes y del año",
        "Soporte por email",
      ],
    },
    {
      id: "profesional",
      name: "Profesional",
      vehicle: "sedan",
      monthly: 200,
      annualMonthly: 167,
      tagline: "Para la agencia que crece.",
      badge: "Más elegido",
      maxStock: 150,
      features: [
        "Hasta 150 autos en stock",
        "6 usuarios con zonas y permisos (elegís quién ve la plata)",
        "600 consultas de precio de revista por mes",
        "40 informes crediticios por mes",
        "Carga masiva con foto del cuaderno o PDF: 30 cargas por mes",
        "Estadísticas completas: gastos por categoría, lo que más vendés, días en stock",
        "Agenda de tareas, cuotas y reservas",
        "Soporte por WhatsApp",
      ],
    },
    {
      id: "concesionaria",
      name: "Concesionaria",
      vehicle: "pickup",
      monthly: 300,
      annualMonthly: 250,
      tagline: "Para equipos grandes.",
      maxStock: null,
      features: [
        "Autos en stock ilimitados",
        "Usuarios ilimitados con zonas y permisos",
        "Consultas de precio de revista ilimitadas",
        "120 informes crediticios por mes, y extras a precio preferencial",
        "Carga masiva ilimitada",
        "Migración de tus planillas y capacitación del equipo",
        "Soporte prioritario por WhatsApp",
      ],
    },
  ] satisfies Plan[],
  customLine: "¿Necesitás algo distinto? Escribinos y armamos un plan a medida.",
};

/** Plan recomendado según la cantidad de autos en stock. */
export function recommendedPlan(stock: number): PlanId {
  for (const plan of PRICING.plans) {
    if (plan.maxStock !== null && stock <= plan.maxStock) return plan.id;
  }
  return PRICING.plans[PRICING.plans.length - 1].id;
}
