"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";

const POSTER_URL = "/clima/cartel";

async function fetchPoster(): Promise<File> {
  const res = await fetch(POSTER_URL);
  if (!res.ok) throw new Error(`Poster answered ${res.status}`);
  return new File([await res.blob()], "clima-reconquista.png", { type: "image/png" });
}

export function SharePoster({ text }: { text: string }) {
  // Loaded ahead of time: browsers only allow sharing right after the tap
  const poster = useRef<File | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [canShareFiles, setCanShareFiles] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPoster()
      .then((file) => {
        if (cancelled) return;
        poster.current = file;
        setCanShareFiles(!!navigator.canShare?.({ files: [file] }));
        setState("ready");
      })
      .catch(() => { if (!cancelled) setState("error"); });
    return () => { cancelled = true; };
  }, []);

  async function share() {
    if (!poster.current) return;
    try {
      await navigator.share({ files: [poster.current], text });
    } catch {
      // The person closed the share sheet
    }
  }

  const button = "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors";
  const primary = `${button} bg-green-700 text-white hover:bg-green-800`;
  const secondary = `${button} border border-gray-300 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800`;

  return (
    <div className="flex flex-wrap gap-2">
      {canShareFiles ? (
        <button onClick={share} className={primary}>
          <Share2 className="h-4 w-4" />
          Enviar cartel por WhatsApp
        </button>
      ) : (
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={primary}>
          <Share2 className="h-4 w-4" />
          Enviar texto por WhatsApp
        </a>
      )}
      {state !== "error" && (
        <a href={POSTER_URL} download="clima-reconquista.png" className={secondary}>
          <Download className="h-4 w-4" />
          Descargar cartel
        </a>
      )}
    </div>
  );
}
