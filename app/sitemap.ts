import { MetadataRoute } from "next";

const BASE_URL = "https://reportesreconquista.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: BASE_URL, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/farmacia-de-turno`, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/clima`, lastModified, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE_URL}/medicos`, lastModified, changeFrequency: "weekly", priority: 0.9 },
  ];
}
