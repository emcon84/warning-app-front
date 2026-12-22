"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, Loader2, Share2 } from "lucide-react";

const POSTER_URL = "/clima/cartel";

type State = "loading" | "share" | "copy" | "copied" | "download" | "error";

async function fetchPoster(): Promise<File> {
  const res = await fetch(POSTER_URL);
  if (!res.ok) throw new Error(`Poster answered ${res.status}`);
  return new File([await res.blob()], "clima-reconquista.png", { type: "image/png" });
}

/** iPads identify themselves as Macs, but Macs have no touch screen. */
function isIOS(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
}

export function SharePoster({ text }: { text: string }) {
  // Loaded ahead of time: browsers only allow sharing right after the tap
  const [poster, setPoster] = useState<File | null>(null);
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    let cancelled = false;
    fetchPoster()
      .then((file) => {
        if (cancelled) return;
        setPoster(file);
        if (navigator.canShare?.({ files: [file] })) setState("share");
        else setState(navigator.clipboard && "ClipboardItem" in window ? "copy" : "download");
      })
      .catch(() => { if (!cancelled) setState("error"); });
    return () => { cancelled = true; };
  }, []);

  async function share() {
    if (!poster) return;
    try {
      // On iOS, WhatsApp drops the image when it comes with text
      await navigator.share(isIOS() ? { files: [poster] } : { files: [poster], text });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setState("download");
    }
  }

  async function copy() {
    if (!poster) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": poster })]);
      setState("copied");
    } catch {
      setState("download");
    }
  }

  const button = "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors";
  const primary = `${button} bg-green-700 text-white hover:bg-green-800 disabled:opacity-60`;
  const secondary = `${button} border border-gray-300 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800`;

  if (state === "error") {
    return (
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={primary}>
        <Share2 className="h-4 w-4" />
        Enviar por WhatsApp
      </a>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {state === "loading" && (
          <button disabled className={primary}>
            <Loader2 className="h-4 w-4 animate-spin" />
            Preparando cartel
          </button>
        )}
        {state === "share" && (
          <button onClick={share} className={primary}>
            <Share2 className="h-4 w-4" />
            Enviar cartel por WhatsApp
          </button>
        )}
        {(state === "copy" || state === "copied") && (
          <button onClick={copy} className={primary}>
            {state === "copied" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {state === "copied" ? "Cartel copiado" : "Copiar cartel para WhatsApp"}
          </button>
        )}
        <a href={POSTER_URL} download="clima-reconquista.png" className={state === "download" ? primary : secondary}>
          <Download className="h-4 w-4" />
          Descargar cartel
        </a>
      </div>
      <p role="status" className="mt-2 text-sm text-gray-600 empty:hidden dark:text-gray-400">
        {state === "copied" && (
          <>
            Pegalo en el chat con Ctrl+V.{" "}
            <a href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Abrir WhatsApp Web</a>
          </>
        )}
        {state === "download" && "Descargá el cartel y adjuntalo en el chat."}
      </p>
    </div>
  );
}
