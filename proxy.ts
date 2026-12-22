import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Sections removed when the app was reduced to reports, pharmacies and doctors.
// They answer 410 Gone so search engines drop them from the index. Do not
// disallow them in robots.ts: crawlers must reach the URL to see the 410.
const REMOVED_SECTIONS = new Set([
  "buscar", "demo", "oficios", "profesional", "profesionales",
  "comercio", "comercios", "para-comercios", "ofertas", "post", "share",
  "empleo", "empleos", "empleado", "vacante", "evento", "eventos", "mis-eventos",
  "chat", "chats", "mi-perfil", "patio-limpio",
]);

const GONE_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sección no disponible | Reportes Reconquista</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;box-sizing:border-box;text-align:center;font-family:system-ui,sans-serif;background:#030712;color:#fff">
<h1 style="margin:0;font-size:24px">Esta sección ya no está disponible</h1>
<p style="margin:0;color:#9ca3af">Ahora la app se enfoca en reportes, farmacias y médicos.</p>
<a href="/" style="background:#2563eb;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">Ir al inicio</a>
</body>
</html>`;

export default clerkMiddleware((_auth, req) => {
  if (REMOVED_SECTIONS.has(req.nextUrl.pathname.split("/")[1])) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
