export interface Farmacia {
  id: string;
  nombre: string;
  direccion: string;
  telefono: string | null;
  googleMapsUrl?: string;
  lat: number;
  lng: number;
  activo: boolean;
  createdAt: string;
  esDeturno?: boolean;
}

/** Pharmacies missing from our database have no coordinates. */
export type DutyPharmacy = Omit<Farmacia, "lat" | "lng"> & { lat: number | null; lng: number | null };

export interface DutyShift {
  fecha: string;
  desde?: string | null;
  hasta?: string | null;
  farmacias: DutyPharmacy[];
}

export interface TurnoResponse extends DutyShift {
  raw: string[];
  proximos?: DutyShift[];
}
