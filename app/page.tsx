import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { API_URL } from "./lib/api/client";
import type { TurnoResponse } from "./types";

export const metadata: Metadata = {
  title: "App ciudadana para Reconquista, Santa Fe",
  description: "Reportá problemas en la vía pública, encontrá médicos IAPOS/PAMI y consultá la farmacia de turno en Reconquista, Santa Fe.",
  keywords: [
    "Reconquista", "Santa Fe", "reportes ciudadanos", "baches Reconquista",
    "medicos IAPOS Reconquista", "farmacias turno Reconquista", "app vecinos Reconquista",
  ],
  alternates: { canonical: "https://reportesreconquista.com" },
  openGraph: {
    type: "website",
    url: "https://reportesreconquista.com",
    siteName: "Reportes Reconquista",
    title: "Reportes Reconquista | App ciudadana para Reconquista, Santa Fe",
    description: "Reportá problemas en la vía pública, encontrá médicos IAPOS/PAMI y consultá la farmacia de turno en Reconquista, Santa Fe.",
    locale: "es_AR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Reportes Reconquista | App ciudadana para Reconquista, Santa Fe",
    description: "Reportá problemas en la vía pública, encontrá médicos IAPOS/PAMI y consultá la farmacia de turno en Reconquista, Santa Fe.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://reportesreconquista.com/#app",
      name: "Reportes Reconquista",
      url: "https://reportesreconquista.com",
      description: "Plataforma ciudadana de reportes urbanos, médicos y farmacias de turno en Reconquista, Santa Fe, Argentina.",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web, Android, iOS",
      offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" },
      featureList: [
        "Reportes ciudadanos geolocalizados",
        "Directorio de medicos IAPOS y PAMI",
        "Farmacias de turno en tiempo real",
        "Notificaciones push",
        "PWA instalable",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://reportesreconquista.com/#business",
      name: "Reportes Reconquista",
      url: "https://reportesreconquista.com",
      description: "Plataforma de servicios ciudadanos para Reconquista, Santa Fe.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Reconquista",
        addressRegion: "Santa Fe",
        addressCountry: "AR",
      },
      areaServed: { "@type": "City", name: "Reconquista" },
    },
    {
      "@type": "FAQPage",
      "@id": "https://reportesreconquista.com/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Cuál farmacia está de turno hoy en Reconquista?",
          acceptedAnswer: { "@type": "Answer", text: "Podés ver la farmacia de turno hoy en Reconquista en la sección Farmacias de la app. La información se actualiza diariamente con dirección y teléfono." },
        },
        {
          "@type": "Question",
          name: "¿Cómo encontrar médicos IAPOS en Reconquista?",
          acceptedAnswer: { "@type": "Answer", text: "Reportes Reconquista tiene un directorio completo de médicos IAPOS en Reconquista, Santa Fe, con especialidad, dirección y ubicación en el mapa. También incluye médicos PAMI y otras obras sociales." },
        },
        {
          "@type": "Question",
          name: "¿Cómo reportar un problema urbano en Reconquista?",
          acceptedAnswer: { "@type": "Answer", text: "Desde la app Reportes Reconquista podés marcar en el mapa el bache, inundación, alumbrado roto o pastizal. El reporte queda geolocalizado y visible para vecinos y el municipio." },
        },
      ],
    },
  ],
};

async function getTurno(): Promise<TurnoResponse | null> {
  try {
    const res = await fetch(`${API_URL}/api/farmacias/turno`, { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const turno = await getTurno();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient turno={turno} />
    </>
  );
}
