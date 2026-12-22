import type { Sky } from "./weather";

const CLOUD = "M17.5 17H9a6 6 0 1 1 5.7-7.9h1.8a4 4 0 0 1 1 7.9Z";
const RAIN_CLOUD = "M5 14.6A6 6 0 1 1 14.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2";

const PATHS: Record<Sky, string[]> = {
  sun: ["M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z", "M12 2v2", "M12 20v2", "m4.9 4.9 1.4 1.4", "m17.7 17.7 1.4 1.4", "M2 12h2", "M20 12h2", "m6.3 17.7-1.4 1.4", "m19.1 4.9-1.4 1.4"],
  moon: ["M20.9 12.8A9 9 0 1 1 11.2 3.1a7 7 0 0 0 9.7 9.7Z"],
  partly: ["M12 2v2", "m4.9 4.9 1.4 1.4", "M20 12h2", "m19.1 4.9-1.4 1.4", "M15.9 12.7A4 4 0 1 0 8 11.3", "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"],
  cloud: [CLOUD],
  fog: ["M5 14.6A6 6 0 1 1 14.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2", "M16 17H7", "M17 21H9"],
  rain: [RAIN_CLOUD, "M16 14v6", "M8 14v6", "M12 16v6"],
  storm: [RAIN_CLOUD, "m13 12-3 5h4l-3 5"],
};

const COLORS: Record<Sky, string> = {
  sun: "#f59e0b", moon: "#818cf8", partly: "#f59e0b", cloud: "#94a3b8", fog: "#94a3b8", rain: "#3b82f6", storm: "#a855f7",
};

/** Plain SVG, so the same icon renders in the page and in the generated image. */
export function SkyIcon({ sky, size }: { sky: Sky; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={COLORS[sky]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden="true">
      {PATHS[sky].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
