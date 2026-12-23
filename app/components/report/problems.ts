import type { ReportCategory } from "../../types";

export interface Problem {
  category: ReportCategory;
  label: string;
}

export const COMMON_PROBLEMS: Problem[] = [
  { category: "basura", label: "Basura" },
  { category: "alumbrado", label: "Luz de la calle" },
  { category: "baches", label: "Bache" },
  { category: "fugas_agua", label: "Pérdida de agua" },
  { category: "pastizales", label: "Yuyos altos" },
  { category: "arboles", label: "Árbol caído" },
  { category: "accidente", label: "Choque o accidente" },
  { category: "drenaje", label: "Cloaca o desagüe" },
  { category: "robo", label: "Robo" },
];

export const OTHER_PROBLEMS: Problem[] = [
  { category: "personas_sospechosas", label: "Gente sospechosa" },
  { category: "banquetas", label: "Vereda rota" },
  { category: "semaforos", label: "Semáforo" },
  { category: "escombros", label: "Escombros" },
  { category: "limpieza", label: "Lugar sucio" },
  { category: "animales_callejeros", label: "Animales sueltos" },
  { category: "vehiculos_abandonados", label: "Auto abandonado" },
  { category: "senalizacion", label: "Cartel o señal" },
  { category: "plagas", label: "Ratas o plagas" },
  { category: "vandalismo", label: "Algo roto a propósito" },
  { category: "estacionamiento", label: "Mal estacionado" },
  { category: "transporte", label: "Colectivo" },
  { category: "otro", label: "Otra cosa" },
];

/** Problems the city's public services take claims for over WhatsApp. */
export const PUBLIC_SERVICES: ReportCategory[] = [
  "basura", "alumbrado", "pastizales", "fugas_agua", "drenaje", "limpieza", "escombros", "baches", "banquetas",
];

export const SECURITY: ReportCategory[] = ["robo", "personas_sospechosas"];
