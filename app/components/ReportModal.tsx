"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, Camera, CheckCircle, HeartHandshake, Loader2, LocateFixed, MapPin, MoreHorizontal, Phone, Share2, X } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import type { CreateReportData, Report } from "../types";
import { getCategoryIcon } from "../utils/categoryHelpers";
import { CITY_CENTER, UNKNOWN_ADDRESS, findAddress, isNearCity, type Address, type Coordinates } from "./report/location";
import { COMMON_PROBLEMS, OTHER_PROBLEMS, PUBLIC_SERVICES, SECURITY, type Problem } from "./report/problems";
import { shrinkPhoto } from "./report/shrinkPhoto";

const LocationPicker = dynamic(() => import("./report/LocationPicker"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-gray-200 dark:bg-gray-800" />,
});

const PUBLIC_SERVICES_PHONE = "5493482519279";
const OJOS_EN_ALERTA_PHONE = "5493482730030";
const MAX_PHOTOS = 4;

type Step = "problem" | "urgency" | "place" | "details" | "done";
type LocationStatus = "locating" | "found" | "unknown";

interface ReportModalProps {
  /** Set when the person started by tapping a point on the map. */
  initialLocation: Coordinates | null;
  onClose: () => void;
  /** Must reject when the report could not be saved. */
  onSubmit: (data: CreateReportData) => Promise<Report>;
}

const PRIMARY = "flex w-full items-center justify-center gap-2 rounded-2xl bg-green-700 px-5 py-4 text-lg font-bold text-white hover:bg-green-800 disabled:bg-gray-300 disabled:text-gray-600 dark:disabled:bg-gray-700 dark:disabled:text-gray-300";
const SECONDARY = "flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-gray-300 px-5 py-3.5 text-base font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800";

function whatsappUrl(text: string, phone = ""): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function ProblemGrid({ problems, onPick, children }: { problems: Problem[]; onPick: (p: Problem) => void; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {problems.map((problem) => {
        const Icon = getCategoryIcon(problem.category);
        return <Tile key={problem.category} icon={<Icon className="h-9 w-9" />} label={problem.label} onClick={() => onPick(problem)} />;
      })}
      {children}
    </div>
  );
}

function Tile({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-gray-200 bg-gray-50 p-3 text-center text-base font-semibold leading-tight hover:border-green-600 active:bg-green-50 dark:border-gray-700 dark:bg-gray-800 dark:active:bg-gray-700"
    >
      <span className="text-green-700 dark:text-green-400">{icon}</span>
      {label}
    </button>
  );
}

export default function ReportModal({ initialLocation, onClose, onSubmit }: ReportModalProps) {
  const { isDark } = useTheme();
  const [step, setStep] = useState<Step>("problem");
  const [showOthers, setShowOthers] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isUrgent, setIsUrgent] = useState(false);
  const [position, setPosition] = useState<Coordinates>(initialLocation ?? CITY_CENTER);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>(initialLocation ? "found" : "unknown");
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [isFindingAddress, setIsFindingAddress] = useState(false);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  // Ignores a slow GPS answer once the person has placed the pin
  const locationRequest = useRef(0);

  const isSecurity = !!problem && SECURITY.includes(problem.category);
  const isAccident = problem?.category === "accidente";
  const needsComment = problem?.category === "otro" && !comment.trim();

  useEffect(() => {
    if (locationStatus !== "found") return;
    const controller = new AbortController();
    setAddress(null);
    setIsFindingAddress(true);
    const timer = setTimeout(() => {
      findAddress(position, controller.signal)
        .then(setAddress)
        .catch(() => {})
        .finally(() => { if (!controller.signal.aborted) setIsFindingAddress(false); });
    }, 700);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [position, locationStatus]);

  function locate() {
    if (!navigator.geolocation) return;
    const request = ++locationRequest.current;
    setLocationStatus("locating");
    setLocationNotice(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== locationRequest.current) return;
        const found = { lat: coords.latitude, lng: coords.longitude };
        if (isNearCity(found)) {
          setPosition(found);
          setLocationStatus("found");
        } else {
          setLocationStatus("unknown");
          setLocationNotice("Parece que no estás en Reconquista.");
        }
      },
      () => {
        if (request !== locationRequest.current) return;
        setLocationStatus("unknown");
        setLocationNotice("No pudimos ver dónde estás.");
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    );
  }

  function placePin(next: Coordinates) {
    locationRequest.current++;
    setPosition({ lat: next.lat, lng: next.lng });
    setLocationStatus("found");
    setLocationNotice(null);
  }

  function goToPlace() {
    setStep("place");
    if (locationStatus === "unknown") locate();
  }

  function pickProblem(picked: Problem) {
    setProblem(picked);
    setIsUrgent(false);
    if (SECURITY.includes(picked.category) || picked.category === "accidente") setStep("urgency");
    else goToPlace();
  }

  function goBack() {
    if (step === "problem") setShowOthers(false);
    else if (step === "urgency") setStep("problem");
    else if (step === "place") setStep(isSecurity || isAccident ? "urgency" : "problem");
    else if (step === "details") setStep("place");
  }

  async function addPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    const added = await Promise.all(files.slice(0, MAX_PHOTOS - photos.length).map(async (original) => {
      const file = await shrinkPhoto(original);
      return { file, preview: URL.createObjectURL(file) };
    }));
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
  }

  async function send() {
    if (!problem || isSending) return;
    setIsSending(true);
    setHasFailed(false);
    try {
      // Someone quick can get here before the address does
      const place = address ?? await findAddress(position, AbortSignal.timeout(4_000)).catch(() => null);
      setAddress(place);
      setReport(await onSubmit({
        ...position,
        ...(place ?? UNKNOWN_ADDRESS),
        category: problem.category,
        description: comment.trim() || problem.label,
        photos: photos.map((p) => p.file),
        isUrgent,
      }));
      setStep("done");
    } catch {
      setHasFailed(true);
    } finally {
      setIsSending(false);
    }
  }

  const place = address
    ? `${address.direccion}${address.barrio !== UNKNOWN_ADDRESS.barrio ? `, barrio ${address.barrio}` : ""}`
    : null;
  const mapsUrl = `https://www.google.com/maps?q=${position.lat},${position.lng}`;
  const stepNumber = { problem: 1, urgency: 1, place: 2, details: 3, done: 3 }[step];
  const title = {
    problem: "¿Qué pasa?",
    urgency: isAccident ? "¿Hay heridos?" : "¿Está pasando ahora?",
    place: "¿Dónde es?",
    details: "¿Querés sumar una foto?",
    done: "",
  }[step];
  const canGoBack = step !== "done" && (step !== "problem" || showOthers);

  return (
    <div className="fixed inset-0 z-[9999] flex justify-center bg-black/60 text-gray-900 dark:text-white sm:items-center" role="dialog" aria-modal="true" aria-label="Avisar un problema">
      <div className="flex h-dvh w-full flex-col bg-white dark:bg-gray-900 sm:h-[min(46rem,92dvh)] sm:max-w-lg sm:overflow-hidden sm:rounded-3xl">
        <header className="flex flex-shrink-0 items-center gap-2 px-3 pt-3">
          {canGoBack && (
            <button onClick={goBack} disabled={isSending} aria-label="Volver" className="rounded-full p-3 hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft className="h-6 w-6" />
            </button>
          )}
          {step !== "done" && (
            <div className="flex flex-1 gap-1.5 px-2" role="img" aria-label={`Paso ${stepNumber} de 3`}>
              {[1, 2, 3].map((n) => (
                <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= stepNumber ? "bg-green-600" : "bg-gray-200 dark:bg-gray-700"}`} />
              ))}
            </div>
          )}
          <button onClick={onClose} disabled={isSending} aria-label="Cerrar" className="ml-auto rounded-full p-3 hover:bg-gray-100 dark:hover:bg-gray-800">
            <X className="h-6 w-6" />
          </button>
        </header>

        {title && <h2 className="flex-shrink-0 px-5 pb-4 pt-2 text-2xl font-black">{title}</h2>}

        {step === "problem" && (
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            {showOthers ? (
              <ProblemGrid problems={OTHER_PROBLEMS} onPick={pickProblem} />
            ) : (
              <ProblemGrid problems={COMMON_PROBLEMS} onPick={pickProblem}>
                <Tile icon={<MoreHorizontal className="h-9 w-9" />} label="Otro problema" onClick={() => setShowOthers(true)} />
              </ProblemGrid>
            )}
          </div>
        )}

        {step === "urgency" && (
          <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-6">
            <p className="text-base">{isAccident ? "Si hay alguien lastimado, primero llamá al 911." : "Si hay alguien en peligro, primero llamá al 911."}</p>
            <a href="tel:911" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-700 px-5 py-4 text-lg font-bold text-white hover:bg-red-800">
              <Phone className="h-6 w-6" />
              Llamar al 911
            </a>
            <div className="space-y-3 pt-4">
              {isAccident ? (
                <button onClick={goToPlace} className={SECONDARY}>Seguir con el aviso</button>
              ) : (
                <>
                  <button onClick={() => { setIsUrgent(true); goToPlace(); }} className={SECONDARY}>Sí, está pasando ahora</button>
                  <button onClick={() => { setIsUrgent(false); goToPlace(); }} className={SECONDARY}>No, ya pasó</button>
                </>
              )}
            </div>
          </div>
        )}

        {step === "place" && (
          <>
            <div className="relative min-h-0 flex-1">
              <LocationPicker center={position} onMove={placePin} isDark={isDark} />
              <button onClick={locate} className="absolute bottom-7 right-3 z-10 flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold text-gray-900 shadow-lg">
                <LocateFixed className="h-5 w-5 text-blue-700" />
                Donde estoy
              </button>
            </div>
            <div className="flex-shrink-0 space-y-3 p-5" aria-live="polite">
              {locationStatus === "locating" && (
                <p className="flex items-center gap-2 text-lg font-semibold"><Loader2 className="h-5 w-5 animate-spin" /> Buscando dónde estás...</p>
              )}
              {locationStatus === "unknown" && (
                <p className="text-lg font-semibold">{locationNotice} Mové el mapa hasta el lugar.</p>
              )}
              {locationStatus === "found" && (
                <div>
                  <p className="flex items-start gap-2 text-lg font-semibold leading-snug">
                    <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
                    {place ? `Cerca de ${place}` : isFindingAddress ? "Buscando la dirección..." : "Lugar marcado en el mapa"}
                  </p>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">¿No es ahí? Mové el mapa con el dedo.</p>
                </div>
              )}
              <button onClick={() => setStep("details")} disabled={locationStatus !== "found"} className={PRIMARY}>Es acá</button>
            </div>
          </>
        )}

        {step === "details" && (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 pb-4">
              {photos.length > 0 && (
                <ul className="grid grid-cols-2 gap-3">
                  {photos.map((photo, i) => (
                    <li key={photo.preview} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.preview} alt={`Foto ${i + 1}`} className="h-32 w-full rounded-2xl object-cover" />
                      <button onClick={() => setPhotos(photos.filter((p) => p !== photo))} aria-label={`Quitar foto ${i + 1}`} className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-2 text-white">
                        <X className="h-5 w-5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {photos.length < MAX_PHOTOS && (
                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-gray-400 p-6 text-lg font-bold focus-within:ring-2 focus-within:ring-green-600 dark:border-gray-600">
                  <Camera className="h-10 w-10 text-green-700 dark:text-green-400" />
                  {photos.length > 0 ? "Agregar otra foto" : "Agregar foto"}
                  <input type="file" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
                </label>
              )}
              <label className="block text-base font-semibold">
                {problem?.category === "otro" ? "Contanos qué pasa" : "¿Querés contar algo más? (opcional)"}
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  placeholder="Ejemplo: hace tres días que está así"
                  className="mt-2 w-full resize-none rounded-2xl border-2 border-gray-300 bg-white p-4 text-base font-normal focus:border-green-600 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                />
              </label>
            </div>
            <div className="flex-shrink-0 space-y-3 border-t border-gray-200 p-5 dark:border-gray-800">
              <p className="text-sm text-gray-600 dark:text-gray-400">{problem?.label}{place && `, cerca de ${place}`}</p>
              {hasFailed && <p role="alert" className="font-semibold text-red-700 dark:text-red-400">No se pudo enviar. Revisá tu conexión y probá de nuevo.</p>}
              <button onClick={send} disabled={isSending || needsComment} className={PRIMARY}>
                {isSending && <Loader2 className="h-5 w-5 animate-spin" />}
                {isSending ? "Enviando..." : "Enviar aviso"}
              </button>
            </div>
          </>
        )}

        {step === "done" && problem && report && (
          <div className="flex flex-1 flex-col overflow-y-auto p-6 text-center">
            <CheckCircle className="mx-auto mt-auto h-20 w-20 flex-shrink-0 text-green-600" />
            <h2 className="mt-4 text-3xl font-black">¡Listo, gracias!</h2>
            <p className="mt-2 text-lg">Tu aviso ya está en el mapa.</p>
            <div className="mt-6 flex items-center gap-4 rounded-2xl bg-green-50 p-4 text-left text-green-900 dark:bg-green-950 dark:text-green-100">
              <HeartHandshake className="h-10 w-10 flex-shrink-0" />
              <p>
                <strong className="block text-lg leading-snug">Entre todos nos ayudamos</strong>
                Con cada aviso hacés una comunidad mejor. Si ves otro problema, contalo.
              </p>
            </div>
            <div className="mb-auto mt-6 space-y-3">
              <a
                href={whatsappUrl(`*${problem.label}*${place ? ` cerca de ${place}` : ""}\n${comment.trim() ? `${comment.trim()}\n` : ""}\nMiralo en el mapa:\nhttps://reportesreconquista.com/?report=${report.id}`)}
                target="_blank" rel="noopener noreferrer" className={PRIMARY}
              >
                <Share2 className="h-5 w-5" />
                Compartir por WhatsApp
              </a>
              {PUBLIC_SERVICES.includes(problem.category) && (
                <a
                  href={whatsappUrl(`*RECLAMO DE SERVICIOS PÚBLICOS*\n\n*Problema:* ${problem.label}\n${comment.trim() ? `*Detalle:* ${comment.trim()}\n` : ""}${place ? `*Lugar:* cerca de ${place}\n` : ""}*Mapa:* ${mapsUrl}\n\nreportesreconquista.com`, PUBLIC_SERVICES_PHONE)}
                  target="_blank" rel="noopener noreferrer" className={SECONDARY}
                >
                  Mandar reclamo a Servicios Públicos
                </a>
              )}
              {isSecurity && isUrgent && (
                <a
                  href={whatsappUrl(`*URGENTE: ${problem.label}*\n\n${comment.trim() ? `${comment.trim()}\n` : ""}${place ? `*Lugar:* cerca de ${place}\n` : ""}*Mapa:* ${mapsUrl}\n\nreportesreconquista.com`, OJOS_EN_ALERTA_PHONE)}
                  target="_blank" rel="noopener noreferrer" className={SECONDARY}
                >
                  Avisar a Ojos en Alerta
                </a>
              )}
              <button onClick={onClose} className="w-full p-3 text-base font-semibold underline">Volver al mapa</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
