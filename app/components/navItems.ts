import { CloudSun, MapPin, Pill, Stethoscope } from "lucide-react";

export const NAV_ITEMS = [
  { label: "Reportes",  Icon: MapPin,      href: "/" },
  { label: "Farmacias", Icon: Pill,        href: "/farmacia-de-turno" },
  { label: "Clima",     Icon: CloudSun,    href: "/clima" },
  { label: "Médicos",   Icon: Stethoscope, href: "/medicos" },
] as const;

export type NavHref = (typeof NAV_ITEMS)[number]["href"];

export function isNavItemActive(href: NavHref, pathname: string, view: string | null): boolean {
  switch (href) {
    case "/":
      return pathname === "/" && view !== "farmacias" && view !== "doctors";
    case "/farmacia-de-turno":
      return pathname === href || (pathname === "/" && view === "farmacias");
    case "/clima":
      return pathname === href;
    case "/medicos":
      return pathname.startsWith("/medico") || (pathname === "/" && view === "doctors");
  }
}
