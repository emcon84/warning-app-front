import { Home, MapPin, Pill, Stethoscope } from "lucide-react";

export const NAV_ITEMS = [
  { label: "Inicio",    Icon: Home,        href: "/" },
  { label: "Reportes",  Icon: MapPin,      href: "/app" },
  { label: "Farmacias", Icon: Pill,        href: "/app?view=farmacias" },
  { label: "Médicos",   Icon: Stethoscope, href: "/medicos" },
] as const;

export type NavHref = (typeof NAV_ITEMS)[number]["href"];

export function isNavItemActive(href: NavHref, pathname: string, view: string | null): boolean {
  switch (href) {
    case "/":
      return pathname === "/";
    case "/app":
      return pathname === "/app" && view !== "farmacias" && view !== "doctors";
    case "/app?view=farmacias":
      return pathname === "/app" && view === "farmacias";
    case "/medicos":
      return pathname.startsWith("/medico") || (pathname === "/app" && view === "doctors");
  }
}
