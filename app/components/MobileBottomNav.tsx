"use client";

import { Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "../contexts/ThemeContext";
import { NAV_ITEMS, isNavItemActive } from "./navItems";

const HIDDEN_PATHS = ["/sign-in", "/sign-up", "/admin"];

function Nav() {
  const router = useRouter();
  const pathname = usePathname();
  const view = useSearchParams().get("view");
  const { isDark } = useTheme();

  if (HIDDEN_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  return (
    <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-[1001] backdrop-blur-md border-t safe-area-bottom ${isDark ? "bg-gray-900/95 border-gray-800" : "bg-white/95 border-gray-200"}`}>
      <div className="flex items-center justify-around px-1 py-2">
        {NAV_ITEMS.map(({ label, Icon, href }) => {
          const color = isNavItemActive(href, pathname, view) ? "text-blue-400" : "text-gray-500";
          return (
            <button
              key={label}
              onClick={() => router.push(href)}
              className="flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl transition-colors min-w-0 flex-1"
            >
              <Icon className={`w-5 h-5 flex-shrink-0 transition-colors ${color}`} />
              <span className={`text-[9px] font-medium leading-none transition-colors ${color}`}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function MobileBottomNav() {
  return (
    <Suspense fallback={null}>
      <Nav />
    </Suspense>
  );
}
