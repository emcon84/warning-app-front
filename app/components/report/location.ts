export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Address {
  direccion: string;
  barrio: string;
}

export const UNKNOWN_ADDRESS: Address = { direccion: "Sin especificar", barrio: "Sin especificar" };
export const CITY_CENTER: Coordinates = { lat: -29.15, lng: -59.65 };

const MAX_DEGREES_FROM_CITY = 0.3;

export function isNearCity({ lat, lng }: Coordinates): boolean {
  return Math.abs(lat - CITY_CENTER.lat) < MAX_DEGREES_FROM_CITY && Math.abs(lng - CITY_CENTER.lng) < MAX_DEGREES_FROM_CITY;
}

/** Nearest address according to OpenStreetMap, or null when it has none. */
export async function findAddress({ lat, lng }: Coordinates, signal: AbortSignal): Promise<Address | null> {
  const params = new URLSearchParams({ format: "jsonv2", lat: String(lat), lon: String(lng), zoom: "18", "accept-language": "es" });
  const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, { signal });
  if (!res.ok) return null;
  const { address } = (await res.json()) as { address?: Record<string, string> };
  if (!address?.road) return null;
  const barrio = address.neighbourhood ?? address.suburb ?? address.quarter;
  return {
    direccion: [address.road, address.house_number].filter(Boolean).join(" "),
    barrio: barrio?.replace(/^Barrio /i, "") ?? UNKNOWN_ADDRESS.barrio,
  };
}
