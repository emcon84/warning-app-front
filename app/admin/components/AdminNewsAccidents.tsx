"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2, MapPin, X } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { API_URL } from "../../lib/api/client";
import { CITY_CENTER, findAddress, type Coordinates } from "../../components/report/location";

const LocationPicker = dynamic(() => import("../../components/report/LocationPicker"), { ssr: false });

const DISMISSED_KEY = "news-accidents-dismissed";
const PRIMARY = "flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-green-800 disabled:bg-gray-300 disabled:text-gray-600 dark:disabled:bg-gray-700 dark:disabled:text-gray-300";

interface NewsAccident {
  title: string;
  sourceUrl: string;
  happenedAt: string;
  place: string | null;
  position: Coordinates | null;
}

interface Props {
  getToken: () => Promise<string | null>;
  onPublished: () => void;
}

function readDismissed(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((url) => typeof url === "string") : [];
  } catch {
    return [];
  }
}

/** Accidents found in the news, waiting for the admin to check the place and publish them. */
export function AdminNewsAccidents({ getToken, onPublished }: Props) {
  const { isDark } = useTheme();
  const [accidents, setAccidents] = useState<NewsAccident[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [selected, setSelected] = useState<NewsAccident | null>(null);
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch(`${API_URL}/api/admin/news-reports`, { headers: { Authorization: `Bearer ${await getToken()}` } });
      if (!res.ok) throw new Error();
      const dismissed = readDismissed();
      setAccidents(((await res.json()) as NewsAccident[]).filter((a) => !dismissed.includes(a.sourceUrl)));
    })().catch(() => setHasFailed(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function remove(accident: NewsAccident) {
    setAccidents((current) => current?.filter((a) => a !== accident) ?? null);
  }

  function dismiss(accident: NewsAccident) {
    // Articles leave the list by themselves after two days, so only the latest matter
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([accident.sourceUrl, ...readDismissed()].slice(0, 100)));
    remove(accident);
  }

  function choosePlace(accident: NewsAccident) {
    setSelected(accident);
    setPosition(accident.position);
    setPublishError(null);
  }

  async function publish() {
    if (!selected || !position || isPublishing) return;
    setIsPublishing(true);
    setPublishError(null);
    try {
      const address = await findAddress(position, AbortSignal.timeout(4_000)).catch(() => null);
      const res = await fetch(`${API_URL}/api/admin/news-reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${await getToken()}` },
        body: JSON.stringify({ sourceUrl: selected.sourceUrl, lat: position.lat, lng: position.lng, ...address }),
      });
      if (!res.ok) throw new Error();
      remove(selected);
      setSelected(null);
      onPublished();
    } catch {
      setPublishError("No se pudo publicar. Probá de nuevo.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <section className="mb-8">
      <h2 className="font-bold">Choques en las noticias</h2>
      <p className="mb-3 mt-0.5 text-sm text-gray-600 dark:text-gray-400">
        De los últimos dos días. Nada se publica hasta que vos lo confirmes.
      </p>

      {hasFailed && <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-400">No se pudieron leer las noticias. Probá más tarde.</p>}
      {!accidents && !hasFailed && <div className="h-16 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-800" />}
      {accidents?.length === 0 && <p className="text-sm text-gray-600 dark:text-gray-400">No hay choques para revisar.</p>}

      <ul className="flex flex-col gap-2">
        {accidents?.map((accident) => (
          <li key={accident.sourceUrl} className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <a href={accident.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{accident.title}</a>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {accident.place ?? "La noticia no dice la esquina"} ·{" "}
              {new Date(accident.happenedAt).toLocaleString("es-AR", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
            </p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => choosePlace(accident)} className={PRIMARY}>
                <MapPin className="h-4 w-4" />
                {accident.position ? "Revisar y publicar" : "Marcar en el mapa"}
              </button>
              <button onClick={() => dismiss(accident)} className="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800">Descartar</button>
            </div>
          </li>
        ))}
      </ul>

      {selected && (
        <div role="dialog" aria-modal="true" aria-label="Ubicar el choque" className="fixed inset-0 z-[9999] flex justify-center bg-black/60 sm:items-center">
          <div className="flex h-dvh w-full flex-col bg-white dark:bg-gray-900 sm:h-[min(42rem,92dvh)] sm:max-w-lg sm:overflow-hidden sm:rounded-3xl">
            <header className="flex items-start gap-2 p-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold">{selected.place ?? "¿Dónde fue?"}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selected.title}</p>
              </div>
              <button onClick={() => setSelected(null)} disabled={isPublishing} aria-label="Cerrar" className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800"><X className="h-6 w-6" /></button>
            </header>
            <div className="min-h-0 flex-1">
              <LocationPicker center={position ?? CITY_CENTER} onMove={({ lat, lng }) => setPosition({ lat, lng })} isDark={isDark} />
            </div>
            <div className="space-y-3 p-4">
              <p className="text-sm">{position ? "¿No es ahí? Mové el mapa hasta la esquina correcta." : "Mové el mapa hasta el lugar del choque."}</p>
              {publishError && <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-400">{publishError}</p>}
              <button onClick={publish} disabled={!position || isPublishing} className={`${PRIMARY} w-full py-3.5 text-base`}>
                {isPublishing && <Loader2 className="h-5 w-5 animate-spin" />}
                {isPublishing ? "Publicando..." : "Publicar en el mapa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
