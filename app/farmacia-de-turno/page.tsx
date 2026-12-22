import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Clock, MapPin, Navigation, Phone, Pill } from "lucide-react";
import Navbar from "../components/Navbar";
import { API_URL } from "../lib/api/client";
import type { DutyPharmacy, TurnoResponse } from "../types";
import { formatDay, formatTime, mapsHref, telHref, titleCase, whatsappHref } from "./helpers";

const PAGE_URL = "https://reportesreconquista.com/farmacia-de-turno";

export const dynamic = "force-dynamic";

const getTurno = cache(async (): Promise<TurnoResponse | null> => {
  try {
    const res = await fetch(`${API_URL}/api/farmacias/turno`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(12_000) });
    if (!res.ok) return null;
    const turno: TurnoResponse = await res.json();
    return turno.farmacias.length > 0 ? turno : null;
  } catch {
    return null;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const turno = await getTurno();
  const title = "Farmacia de turno hoy en Reconquista";
  const description = turno
    ? `De turno hoy ${formatDay(turno.fecha)}: ${turno.farmacias.map((f) => titleCase(f.nombre)).join(", ")}. Dirección, teléfono y cómo llegar.`
    : "Farmacias de turno en Reconquista, Santa Fe, con dirección, teléfono y cómo llegar.";
  return {
    title,
    description,
    alternates: { canonical: PAGE_URL },
    openGraph: { type: "website", url: PAGE_URL, siteName: "Reportes Reconquista", title, description, locale: "es_AR" },
    twitter: { card: "summary", title, description },
  };
}

function PharmacyCard({ farmacia }: { farmacia: DutyPharmacy }) {
  const tel = telHref(farmacia.telefono);
  return (
    <li className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-lg font-bold">Farmacia {titleCase(farmacia.nombre)}</h2>
      <p className="mt-1 flex items-start gap-1.5 text-sm text-gray-600 dark:text-gray-400">
        <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" />
        {farmacia.direccion}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tel && (
          <a href={tel} className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800">
            <Phone className="h-4 w-4" />
            {farmacia.telefono}
          </a>
        )}
        <a
          href={mapsHref(farmacia)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold transition-colors hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <Navigation className="h-4 w-4" />
          Cómo llegar
        </a>
      </div>
    </li>
  );
}

export default async function FarmaciaDeTurnoPage() {
  const turno = await getTurno();
  const proximos = turno?.proximos ?? [];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 pb-48 pt-20 md:max-w-3xl md:pb-16 md:pt-28">
        <h1 className="text-2xl font-black">Farmacia de turno hoy en Reconquista</h1>

        {turno ? (
          <>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-gray-600 dark:text-gray-400">
              <Clock className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>
                Turno del {formatDay(turno.fecha)}
                {turno.hasta && <>, hasta el {formatDay(turno.hasta)} a las {formatTime(turno.hasta)}</>}
              </span>
            </p>

            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {turno.farmacias.map((f) => <PharmacyCard key={f.id} farmacia={f} />)}
            </ul>

            <a
              href={whatsappHref(turno, PAGE_URL)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center rounded-xl border border-green-700 px-4 py-3 text-sm font-semibold text-green-800 transition-colors hover:bg-green-50 dark:border-green-600 dark:text-green-400 dark:hover:bg-green-950"
            >
              Compartir por WhatsApp
            </a>
          </>
        ) : (
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 text-center dark:border-gray-800 dark:bg-gray-900">
            <Pill className="mx-auto h-8 w-8 text-gray-400" />
            <p className="mt-3 font-semibold">No pudimos obtener las farmacias de turno</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Probá de nuevo en unos minutos.</p>
          </div>
        )}

        {proximos.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold">Próximos turnos</h2>
            <dl className="mt-3 divide-y divide-gray-200 dark:divide-gray-800">
              {proximos.map((p) => (
                <div key={p.fecha} className="py-3">
                  <dt className="text-sm font-semibold first-letter:uppercase">{formatDay(p.fecha)}</dt>
                  <dd className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {p.farmacias.map((f) => (
                      <span key={f.id} className="block">{titleCase(f.nombre)}, {f.direccion}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="mt-10 text-sm text-gray-600 dark:text-gray-400">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">¿Cómo funcionan los turnos?</h2>
          <p className="mt-2">
            Cada turno va de las 8:00 a las 8:00 del día siguiente. Entre la medianoche y las 8:00 siguen de turno las
            farmacias del día anterior; esta página ya lo tiene en cuenta.
          </p>
          <p className="mt-2">
            Los turnos pueden cambiar a último momento: llamá antes de ir. Fuente:{" "}
            <a href="https://regionnet.com.ar/servicios/farmacias/" target="_blank" rel="noopener noreferrer" className="underline">RegionNet</a>.
          </p>
          <Link href="/?view=farmacias" className="mt-4 inline-flex items-center gap-1.5 font-semibold text-green-800 dark:text-green-400">
            <MapPin className="h-4 w-4" />
            Ver todas las farmacias en el mapa
          </Link>
        </section>
      </main>
    </div>
  );
}
