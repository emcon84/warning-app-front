import type { DutyPharmacy, TurnoResponse } from "../types";

const DAY_FORMAT = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** Accepts "dd/mm/yyyy" or a local ISO date-time. */
export function formatDay(value: string): string {
  const day = value.includes("/") ? value.split("/").reverse().join("-") : value.slice(0, 10);
  return DAY_FORMAT.format(new Date(`${day}T00:00:00Z`)).replace(",", "");
}

export function formatTime(iso: string): string {
  return iso.slice(11, 16).replace(/^0/, "");
}

export function titleCase(name: string): string {
  return name.toLocaleLowerCase("es-AR").replace(/(^|[\s.])\p{L}/gu, (c) => c.toLocaleUpperCase("es-AR"));
}

/** "(3482) 421405 / 15218311" -> "tel:+543482421405" */
export function telHref(phone: string | null): string | null {
  const digits = (phone ?? "").split("/")[0].replace(/\D/g, "").replace(/^0/, "");
  if (!digits) return null;
  return digits.length === 10 ? `tel:+54${digits}` : `tel:${digits}`;
}

export function mapsHref(f: DutyPharmacy): string {
  return f.googleMapsUrl
    || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Farmacia ${f.nombre}, ${f.direccion}, Reconquista, Santa Fe`)}`;
}

export function whatsappHref(turno: TurnoResponse, pageUrl: string): string {
  const lines = turno.farmacias.map((f) => `• *${titleCase(f.nombre)}*: ${f.direccion}${f.telefono ? ` - ${f.telefono}` : ""}`);
  const text = `*Farmacias de turno en Reconquista*\n${formatDay(turno.fecha)}, de 8 a 8\n\n${lines.join("\n")}\n\n${pageUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
