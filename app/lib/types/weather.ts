export type AlertLevel = "amarilla" | "naranja" | "roja";

export interface WeatherAlert {
  evento: string;
  nivel: AlertLevel;
  desde: string;
  hasta: string | null;
  descripcion: string | null;
  recomendaciones: string[];
}

export interface Forecast {
  actual: { hora: string; temperatura: number; sensacion: number; humedad: number; viento: number; rafagas: number; codigo: number; esDeDia: boolean };
  horas: { hora: string; temperatura: number; lluvia: number | null; codigo: number; esDeDia: boolean }[];
  dias: { fecha: string; max: number; min: number; lluvia: number | null; milimetros: number; rafagas: number; codigo: number }[];
}

export interface Weather {
  alertas: WeatherAlert[];
  /** False when the official alerts could not be checked: an empty list then means "unknown". */
  alertasVerificadas: boolean;
  pronostico: Forecast | null;
}
