"use client";

import { useEffect, useState } from "react";
import { useUser, useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useTheme } from "../contexts/ThemeContext";
import type { Report } from "./types";
import { AdminReportsTab } from "./components/AdminReportsTab";
import { AdminNewsAccidents } from "./components/AdminNewsAccidents";
import { API_URL } from "../lib/api/client";
import { useIsAdmin } from "../hooks/useIsAdmin";

export default function AdminPage() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isAdmin = useIsAdmin();
  const { isDark } = useTheme();
  const bgPage = isDark ? "bg-gray-950" : "bg-gray-50";
  const textPrimary = isDark ? "text-white" : "text-gray-900";
  const textMuted = isDark ? "text-gray-500" : "text-gray-400";
  const cardBg = isDark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200";

  useEffect(() => {
    if (!isLoaded) return;
    if (!user) { router.push("/"); return; }
    if (!isAdmin) { router.push("/"); return; }
    loadReports();
  }, [isLoaded, user]);

  async function loadReports() {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_URL}/api/admin/reports`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setReports(await res.json());
    } finally {
      setLoading(false);
    }
  }

  async function deleteReport(id: string) {
    if (!confirm("¿Eliminar este reporte?")) return;
    setDeletingId(id);
    const token = await getToken();
    const res = await fetch(`${API_URL}/api/admin/reports/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setReports(prev => prev.filter(r => r.id !== id));
    setDeletingId(null);
  }

  if (!isLoaded || !user) {
    return (
      <div className={`min-h-screen ${bgPage} flex items-center justify-center`}>
        <div className={`w-6 h-6 border-2 rounded-full animate-spin ${isDark ? "border-gray-700 border-t-white" : "border-gray-300 border-t-gray-900"}`} />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className={`min-h-screen ${bgPage} ${textPrimary}`}>
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 pt-20 md:pt-28 pb-40">
        <h1 className={`mb-6 text-xl font-bold ${textPrimary}`}>Panel de administración</h1>

        <AdminNewsAccidents getToken={getToken} onPublished={loadReports} />

        <div className="mb-3">
          <p className={`text-sm ${textMuted} mt-0.5`}>Reportes ({reports.length})</p>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className={`h-16 rounded-2xl ${cardBg} animate-pulse`} />
            ))}
          </div>
        ) : (
          <AdminReportsTab reports={reports} deletingId={deletingId} onDelete={deleteReport} />
        )}
      </div>
    </div>
  );
}
