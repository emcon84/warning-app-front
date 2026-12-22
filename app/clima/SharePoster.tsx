"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, Share2 } from "lucide-react";

const POSTER_URL = "/clima/cartel";

type State = "loading" | "share" | "link" | "error";

async function fetchPoster(): Promise<File> {
  const res = await fetch(POSTER_URL);
  if (!res.ok) throw new Error(`Poster answered ${res.status}`);
  return new File([await res.blob()], "clima-reconquista.png", { type: "image/png" });
}

/** iPads identify themselves as Macs, but Macs have no touch screen. */
function isIOS(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
}

function isAndroid(): boolean {
  return /Android/.test(navigator.userAgent);
}

export function SharePoster({ text }: { text: string }) {
  // Loaded ahead of time: browsers only allow sharing right after the tap
  const [poster, setPoster] = useState<File | null>(null);
  const [state, setState] = useState<State>("loading");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPoster()
      .then((file) => {
        if (cancelled) return;
        setPoster(file);
        // On iOS, WhatsApp drops either the image or the text, and the text has the link to the site
        setState(navigator.canShare?.({ files: [file] }) && isAndroid() ? "share" : "link");
      })
      .catch(() => { if (!cancelled) setState("error"); });
    return () => { cancelled = true; };
  }, []);

  async function share() {
    if (!poster) return;
    try {
      await navigator.share({ files: [poster], text });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setState("link");
    }
  }

  /** WhatsApp links only carry text, so the image travels in the clipboard and in the link preview. */
  async function openWhatsApp() {
    const isMobile = isIOS() || isAndroid();
    const whatsappUrl = `https://${isMobile ? "wa.me/" : "web.whatsapp.com/send"}?text=${encodeURIComponent(text)}`;
    try {
      if (poster && !isMobile) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": poster })]);
        setCopied(true);
      }
    } catch {
      // Without clipboard access the link preview still shows the poster
    }
    // A blocked pop-up falls back to this same tab
    if (!window.open(whatsappUrl, "_blank")) window.location.href = whatsappUrl;
  }

  const button = "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors";
  const primary = `${button} bg-green-700 text-white hover:bg-green-800 disabled:opacity-60`;
  const secondary = `${button} border border-gray-300 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800`;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {state === "loading" ? (
          <button disabled className={primary}>
            <Loader2 className="h-4 w-4 animate-spin" />
            Preparando cartel
          </button>
        ) : (
          <button onClick={state === "share" ? share : openWhatsApp} className={primary}>
            <Share2 className="h-4 w-4" />
            Enviar por WhatsApp
          </button>
        )}
        {state !== "error" && (
          <a href={POSTER_URL} download="clima-reconquista.png" className={secondary}>
            <Download className="h-4 w-4" />
            Descargar cartel
          </a>
        )}
      </div>
      <p role="status" className="mt-2 text-sm text-gray-600 empty:hidden dark:text-gray-400">
        {copied && "El cartel también quedó copiado: podés pegarlo en el chat para mandarlo en grande."}
      </p>
    </div>
  );
}
