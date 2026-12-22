"use client";

import { Suspense } from "react";
import { Moon, Settings, Sun } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import { useTheme } from "../contexts/ThemeContext";
import ReportsTicker from "./ReportsTicker";
import { NAV_ITEMS, isNavItemActive } from "./navItems";

function NavLinks() {
  const router = useRouter();
  const pathname = usePathname();
  const view = useSearchParams().get("view");
  const { isDark } = useTheme();

  return NAV_ITEMS.map(({ label, href }) => (
    <button
      key={label}
      onClick={() => router.push(href)}
      className={`px-3 py-1 transition-colors whitespace-nowrap flex-shrink-0 ${
        isNavItemActive(href, pathname, view)
          ? "text-green-500 font-semibold border-b-2 border-green-500"
          : isDark ? "text-gray-300 hover:text-white" : "text-gray-600 hover:text-gray-900"
      }`}
    >
      {label}
    </button>
  ));
}

export default function Navbar() {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const { isDark, toggleTheme } = useTheme();

  const surface = isDark ? "bg-gray-900 text-white shadow-lg" : "bg-white text-gray-900 shadow-sm border-b border-gray-200";
  const iconBtn = `p-2 rounded-full transition-colors ${isDark ? "text-gray-400 hover:bg-gray-800" : "text-gray-500 hover:bg-gray-100"}`;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[1002] ${surface}`}>
      <div className="flex items-center gap-2 px-4 py-2 max-w-5xl mx-auto w-full">
        <button onClick={() => router.push("/")} aria-label="Inicio" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src="/icon.svg" className="w-7 h-7 flex-shrink-0" alt="" />
          <span className="font-bold text-sm">Reportes Reconquista</span>
        </button>

        <div className="hidden md:flex flex-1 items-center justify-center text-sm">
          <Suspense fallback={null}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
          {isSignedIn && <UserButton />}
          <button onClick={() => router.push("/settings")} aria-label="Configuración" className={iconBtn}>
            <Settings className="w-4 h-4" />
          </button>
          <button onClick={toggleTheme} aria-label="Alternar tema" className={iconBtn}>
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <ReportsTicker />
    </nav>
  );
}
