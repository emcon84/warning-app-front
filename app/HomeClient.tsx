"use client";

import Link from "next/link";
import { ChevronRight, MapPin, Pill, Stethoscope } from "lucide-react";
import Navbar from "./components/Navbar";
import { HomeTurnoBanner } from "./components/HomeTurnoBanner";
import { useTheme } from "./contexts/ThemeContext";
import type { TurnoResponse } from "./types";

const SECTIONS = [
  {
    href: "/app",
    title: "Reportes",
    description: "Marcá en el mapa baches, inundaciones, alumbrado y otros problemas.",
    Icon: MapPin,
    iconClass: "bg-amber-500/15 text-amber-500",
  },
  {
    href: "/app?view=farmacias",
    title: "Farmacias",
    description: "Todas las farmacias de la ciudad y cuál está de turno hoy.",
    Icon: Pill,
    iconClass: "bg-green-500/15 text-green-500",
  },
  {
    href: "/medicos",
    title: "Médicos",
    description: "Buscá por especialidad y obra social.",
    Icon: Stethoscope,
    iconClass: "bg-blue-500/15 text-blue-500",
  },
];

export default function HomeClient({ turno }: { turno: TurnoResponse | null }) {
  const { isDark } = useTheme();
  const textMuted = isDark ? "text-gray-400" : "text-gray-500";
  const card = isDark
    ? "bg-gray-900 border-gray-800 hover:border-gray-700"
    : "bg-white border-gray-200 hover:border-gray-300";

  return (
    <div className={`min-h-screen ${isDark ? "bg-gray-950 text-white" : "bg-gray-50 text-gray-900"}`}>
      <Navbar />

      <main className="max-w-xl md:max-w-5xl mx-auto px-4 md:px-8 pt-28 pb-32">
        <h1 className="text-2xl font-black">Reportes Reconquista</h1>
        <p className={`text-sm mt-1 mb-6 ${textMuted}`}>
          Reportes ciudadanos, farmacias y médicos de Reconquista, Santa Fe.
        </p>

        <HomeTurnoBanner turno={turno} />

        <div className="grid gap-3 md:grid-cols-3">
          {SECTIONS.map(({ href, title, description, Icon, iconClass }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-4 p-5 rounded-2xl border transition-colors ${card}`}
            >
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${iconClass}`}>
                <Icon className="w-6 h-6" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold">{title}</span>
                <span className={`block text-sm mt-0.5 ${textMuted}`}>{description}</span>
              </span>
              <ChevronRight className={`w-4 h-4 flex-shrink-0 ${textMuted}`} />
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
