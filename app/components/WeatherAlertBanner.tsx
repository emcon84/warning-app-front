"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { LEVEL_COLORS, alertPeriod, alertTitle } from "../clima/weather";
import { API_URL } from "../lib/api/client";
import type { Weather } from "../types";

/** Shows the most severe alert in force over the map. */
export default function WeatherAlertBanner() {
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/clima`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setWeather)
      .catch(() => {});
  }, []);

  const alert = weather?.alertas[0];
  if (!alert) return null;
  const others = weather.alertas.length - 1;
  const { background, text } = LEVEL_COLORS[alert.nivel];

  return (
    <Link
      href="/clima"
      className="absolute left-16 right-3 top-3 z-[999] mx-auto flex max-w-md items-center gap-2.5 rounded-2xl px-3 py-2 shadow-lg"
      style={{ backgroundColor: background, color: text }}
    >
      <TriangleAlert className="h-5 w-5 flex-shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold leading-tight">{alertTitle(alert)}</span>
        <span className="block text-xs">{alertPeriod(alert)}{others > 0 && ` · ${others} más`}</span>
      </span>
      <ChevronRight className="h-4 w-4 flex-shrink-0" />
    </Link>
  );
}
