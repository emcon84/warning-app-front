import type { Metadata } from "next";
import { CheckCircle, CloudOff, Droplets, HelpCircle, TriangleAlert, Wind } from "lucide-react";
import Navbar from "../components/Navbar";
import { getWeather } from "../lib/api/weather";
import type { Weather, WeatherAlert } from "../types";
import { SharePoster } from "./SharePoster";
import { SkyIcon } from "./SkyIcon";
import { LEVEL_COLORS, alertPeriod, alertTitle, describeSky, formatDate } from "./weather";

const PAGE_URL = "https://reportesreconquista.com/clima";
const TITLE = "Clima y alertas en Reconquista";
const DESCRIPTION = "Alertas meteorológicas vigentes y pronóstico para Reconquista, Santa Fe: temperatura, lluvia y viento de hoy y los próximos 7 días.";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const pronostico = (await getWeather())?.pronostico;
  // The version makes chats fetch the current poster instead of an old preview
  const images = pronostico
    ? [{ url: `${PAGE_URL}/cartel?formato=link&v=${encodeURIComponent(pronostico.actual.hora)}`, width: 1200, height: 630, type: "image/png", alt: TITLE }]
    : undefined;

  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: PAGE_URL },
    openGraph: { type: "website", url: PAGE_URL, siteName: "Reportes Reconquista", title: TITLE, description: DESCRIPTION, locale: "es_AR", images },
    twitter: { card: images ? "summary_large_image" : "summary", title: TITLE, description: DESCRIPTION, images },
  };
}

const CARD = "rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900";
const MUTED = "text-gray-600 dark:text-gray-400";

function shareText({ alertas, alertasVerificadas, pronostico }: Weather): string {
  const lines = ["*Clima en Reconquista*"];
  if (alertas.length > 0) lines.push("", ...alertas.map((a) => `*${alertTitle(a)}*\n${alertPeriod(a)}`));
  if (!alertasVerificadas) lines.push("", "No pudimos consultar las alertas oficiales.");
  if (pronostico) {
    const [today] = pronostico.dias;
    lines.push("", `Ahora ${pronostico.actual.temperatura}°, ${describeSky(pronostico.actual.codigo, pronostico.actual.esDeDia).label.toLowerCase()}`);
    lines.push(`Hoy: mínima ${today.min}°, máxima ${today.max}°${today.lluvia === null ? "" : `, lluvia ${today.lluvia}%`}`);
  }
  return [...lines, "", "Mirá el pronóstico hora por hora y los próximos 7 días:", PAGE_URL].join("\n");
}

function AlertCard({ alert }: { alert: WeatherAlert }) {
  const { background, text } = LEVEL_COLORS[alert.nivel];
  return (
    <li className="rounded-2xl p-5" style={{ backgroundColor: background, color: text }}>
      <h2 className="flex items-start gap-2 text-lg font-bold leading-snug">
        <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" />
        {alertTitle(alert)}
      </h2>
      <p className="mt-1 text-sm font-semibold">{alertPeriod(alert)}</p>
      {alert.descripcion && <p className="mt-3 text-sm">{alert.descripcion}</p>}
      {alert.recomendaciones.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-semibold">Qué hacer</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {alert.recomendaciones.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </details>
      )}
    </li>
  );
}

function NoAlerts({ verified }: { verified: boolean }) {
  const Icon = verified ? CheckCircle : HelpCircle;
  return (
    <div className={`flex items-start gap-3 p-4 text-sm ${CARD}`}>
      <Icon className={`mt-0.5 h-5 w-5 flex-shrink-0 ${verified ? "text-green-600" : "text-amber-500"}`} />
      {verified ? (
        <p>No hay alertas vigentes para Reconquista.</p>
      ) : (
        <p>
          No pudimos consultar las alertas oficiales. Miralas en{" "}
          <a href="https://www.smn.gob.ar/alertas" target="_blank" rel="noopener noreferrer" className="font-semibold underline">smn.gob.ar/alertas</a>.
        </p>
      )}
    </div>
  );
}

export default async function ClimaPage() {
  const weather = await getWeather();
  const alertas = weather?.alertas ?? [];
  const pronostico = weather?.pronostico;
  const now = pronostico && describeSky(pronostico.actual.codigo, pronostico.actual.esDeDia);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 pb-28 pt-20 md:max-w-3xl md:pb-16 md:pt-28">
        <h1 className="text-2xl font-black">{TITLE}</h1>

        <div className="mt-5">
          {alertas.length > 0
            ? <ul className="space-y-3">{alertas.map((a) => <AlertCard key={a.evento + a.nivel + a.desde} alert={a} />)}</ul>
            : <NoAlerts verified={!!weather?.alertasVerificadas} />}
        </div>

        {pronostico && now ? (
          <>
            <section className={`mt-4 p-5 ${CARD}`} aria-label="Ahora">
              <div className="flex items-center gap-5">
                <SkyIcon sky={now.sky} size={72} />
                <div>
                  <p className="text-5xl font-black leading-none">{pronostico.actual.temperatura}°</p>
                  <p className="mt-1 font-semibold">{now.label}</p>
                </div>
              </div>
              <p className={`mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm ${MUTED}`}>
                <span>Sensación {pronostico.actual.sensacion}°</span>
                <span className="flex items-center gap-1"><Droplets className="h-4 w-4" /> Humedad {pronostico.actual.humedad}%</span>
                <span className="flex items-center gap-1"><Wind className="h-4 w-4" /> Viento {pronostico.actual.viento} km/h, ráfagas {pronostico.actual.rafagas}</span>
              </p>
            </section>

            <div className="mt-4"><SharePoster text={shareText(weather)} /></div>

            <section className="mt-8">
              <h2 className="text-lg font-bold">Próximas horas</h2>
              <ol tabIndex={0} aria-label="Pronóstico por hora" className={`scrollbar-hide relative mt-3 flex gap-1 overflow-x-auto p-3 ${CARD}`}>
                {pronostico.horas.map((h) => {
                  const { sky, label } = describeSky(h.codigo, h.esDeDia);
                  return (
                    <li key={h.hora} className="flex min-w-14 flex-1 flex-col items-center gap-1.5 text-sm">
                      <span className={MUTED}>{Number(h.hora.slice(11, 13))} hs</span>
                      <SkyIcon sky={sky} size={24} />
                      <span className="sr-only">{label}</span>
                      <span className="font-bold">{h.temperatura}°</span>
                      <span className="text-xs text-blue-700 dark:text-blue-300">{h.lluvia ?? 0}%</span>
                    </li>
                  );
                })}
              </ol>
              <p className={`mt-1.5 text-xs ${MUTED}`}>El porcentaje es la probabilidad de lluvia.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-lg font-bold">Próximos 7 días</h2>
              <ol className={`mt-3 divide-y divide-gray-200 px-4 dark:divide-gray-800 ${CARD}`}>
                {pronostico.dias.map((d, i) => {
                  const { sky, label } = describeSky(d.codigo);
                  return (
                    <li key={d.fecha} className="flex items-center gap-3 py-3 text-sm">
                      <span className="w-14 font-semibold md:w-28">{i === 0 ? "Hoy" : formatDate(d.fecha, true)}</span>
                      <SkyIcon sky={sky} size={24} />
                      <span className="min-w-0 flex-1">
                        <span className="block">{label}</span>
                        <span className="block text-xs text-blue-700 dark:text-blue-300">
                          {d.lluvia !== null && `Lluvia ${d.lluvia}%`}{d.milimetros > 0 && `, ${d.milimetros} mm`}
                        </span>
                      </span>
                      <span className={MUTED}>{d.min}°</span>
                      <span className="w-9 text-right font-bold">{d.max}°</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          </>
        ) : (
          <div className={`mt-4 p-6 text-center ${CARD}`}>
            <CloudOff className="mx-auto h-8 w-8 text-gray-400" />
            <p className="mt-3 font-semibold">El pronóstico no está disponible</p>
            <p className={`mt-1 text-sm ${MUTED}`}>Probá de nuevo en unos minutos.</p>
          </div>
        )}

        <p className={`mt-8 text-xs ${MUTED}`}>
          Alertas del <a href="https://www.smn.gob.ar/alertas" target="_blank" rel="noopener noreferrer" className="underline">Servicio Meteorológico Nacional</a> (CC BY 4.0).
          Pronóstico de <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline">Open-Meteo</a> (CC BY 4.0).
          Ante una emergencia, seguí las indicaciones de Protección Civil.
        </p>
      </main>
    </div>
  );
}
