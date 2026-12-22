import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/sign-in", "/sign-up", "/settings"],
      },
    ],
    sitemap: "https://reportesreconquista.com/sitemap.xml",
  };
}
