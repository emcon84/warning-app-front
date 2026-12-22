import { API_URL } from "./client";
import type { Weather } from "../types/weather";

/** Cached for a minute on the server, so visits do not exhaust the API rate limit. */
export async function getWeather(): Promise<Weather | null> {
  try {
    const res = await fetch(`${API_URL}/api/clima`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(15_000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
