import type { AlertLevel, WeatherAlert } from "../types";

export type Sky = "sun" | "moon" | "partly" | "cloud" | "fog" | "rain" | "storm";

/** WMO weather interpretation codes, as returned by Open-Meteo. */
export function describeSky(code: number, isDay = true): { sky: Sky; label: string } {
  if (code === 0) return { sky: isDay ? "sun" : "moon", label: "Despejado" };
  if (code === 1) return { sky: isDay ? "sun" : "moon", label: "Mayormente despejado" };
  if (code === 2) return { sky: isDay ? "partly" : "cloud", label: "Parcialmente nublado" };
  if (code === 3) return { sky: "cloud", label: "Nublado" };
  if (code <= 48) return { sky: "fog", label: "Niebla" };
  if (code <= 57) return { sky: "rain", label: "Llovizna" };
  if (code <= 82) return { sky: "rain", label: code === 65 || code === 82 ? "Lluvia fuerte" : "Lluvia" };
  return { sky: "storm", label: code >= 96 ? "Tormenta con posible granizo" : "Tormenta" };
}

export const LEVEL_COLORS: Record<AlertLevel, { background: string; text: string }> = {
  amarilla: { background: "#facc15", text: "#1c1917" },
  naranja: { background: "#f97316", text: "#1c1917" },
  roja: { background: "#b91c1c", text: "#ffffff" },
};

const DAY = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", timeZone: "UTC" });
const SHORT_DAY = new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", timeZone: "UTC" });
const MOMENT = new Intl.DateTimeFormat("es-AR", {
  weekday: "long", hour: "numeric", minute: "2-digit", hourCycle: "h23", timeZone: "America/Argentina/Cordoba",
});

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDate(day: string, short = false): string {
  return capitalize((short ? SHORT_DAY : DAY).format(new Date(`${day.slice(0, 10)}T00:00:00Z`)).replace(",", ""));
}

/** Shifts end at hh:59:59; show them as the next full hour. */
function formatMoment(iso: string): string {
  const parts = MOMENT.formatToParts(new Date(Math.ceil(Date.parse(iso) / 60_000) * 60_000));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("weekday")} a las ${Number(get("hour"))}:${get("minute")}`;
}

export function alertTitle(alert: WeatherAlert): string {
  return `Alerta ${alert.nivel} por ${alert.evento.toLowerCase()}`;
}

export function alertPeriod(alert: WeatherAlert, now = Date.now()): string {
  const end = alert.hasta ? ` hasta el ${formatMoment(alert.hasta)}` : "";
  return Date.parse(alert.desde) > now ? `Desde el ${formatMoment(alert.desde)}${end}` : `Vigente${end}`;
}
