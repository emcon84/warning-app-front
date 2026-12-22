import { readFile } from "fs/promises";
import { join } from "path";
import { ImageResponse } from "next/og";
import { getWeather } from "../../lib/api/weather";
import { SkyIcon } from "../SkyIcon";
import { LEVEL_COLORS, alertPeriod, alertTitle, describeSky, formatDate } from "../weather";

export const dynamic = "force-dynamic";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export async function GET(request: Request) {
  const weather = await getWeather();
  if (!weather?.pronostico) return new Response("Pronóstico no disponible", { status: 503 });

  const { alertas, alertasVerificadas, pronostico: { actual, dias } } = weather;
  const now = describeSky(actual.codigo, actual.esDeDia);
  const shown = alertas.slice(0, 2);
  const hidden = alertas.length - shown.length;
  const note = !alertasVerificadas
    ? "No pudimos consultar las alertas oficiales. Miralas en smn.gob.ar/alertas"
    : hidden > 0 ? `${hidden === 1 ? "Hay 1 alerta" : `Hay ${hidden} alertas`} más en la web` : null;
  const days = dias.slice(0, shown.length > 1 ? 3 : 4);
  const [medium, extraBold] = await Promise.all([font("Montserrat-Medium.ttf"), font("Montserrat-ExtraBold.ttf")]);

  const fonts = [
    { name: "Montserrat", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Montserrat", data: extraBold, weight: 800 as const, style: "normal" as const },
  ];
  const headers = { "Cache-Control": "no-store" };

  // Chats show landscape link previews larger than portrait ones
  if (new URL(request.url).searchParams.get("formato") === "link") {
    const [today] = dias;
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 52, background: "#0b1220", color: "#ffffff", fontFamily: "Montserrat", fontWeight: 500 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 52, fontWeight: 800 }}>Clima en Reconquista</div>
            <div style={{ display: "flex", fontSize: 28, color: "#94a3b8" }}>{`${formatDate(actual.hora)}, ${actual.hora.slice(11, 16)} hs`}</div>
          </div>
          {shown.length > 0 && (
            <div style={{ display: "flex", gap: 20 }}>
              {shown.map((alert) => (
                <div key={alertTitle(alert) + alert.desde} style={{ display: "flex", flexDirection: "column", flex: 1, padding: "22px 28px", borderRadius: 24, background: LEVEL_COLORS[alert.nivel].background, color: LEVEL_COLORS[alert.nivel].text }}>
                  <div style={{ display: "flex", fontSize: 36, fontWeight: 800, lineHeight: 1.15 }}>{alertTitle(alert)}</div>
                  <div style={{ display: "flex", fontSize: 23, marginTop: 8 }}>{alertPeriod(alert)}</div>
                </div>
              ))}
            </div>
          )}
          {note && <div style={{ display: "flex", fontSize: 26, color: "#fcd34d" }}>{note}</div>}
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <SkyIcon sky={now.sky} size={150} />
            <div style={{ display: "flex", fontSize: 140, fontWeight: 800, lineHeight: 1 }}>{`${actual.temperatura}°`}</div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", fontSize: 36, fontWeight: 800 }}>{now.label}</div>
              <div style={{ display: "flex", fontSize: 28, color: "#94a3b8", marginTop: 6 }}>{`Hoy: mínima ${today.min}°, máxima ${today.max}°`}</div>
              {today.lluvia !== null && <div style={{ display: "flex", fontSize: 28, color: "#93c5fd", marginTop: 6 }}>{`Lluvia ${today.lluvia}%`}</div>}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#94a3b8" }}>Alertas: Servicio Meteorológico Nacional · Pronóstico: Open-Meteo</div>
        </div>
      ),
      { width: 1200, height: 630, headers, fonts },
    );
  }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#0b1220", color: "#ffffff", fontFamily: "Montserrat", fontWeight: 500 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 60, fontWeight: 800 }}>Clima en Reconquista</div>
          <div style={{ display: "flex", fontSize: 34, color: "#94a3b8", marginTop: 8 }}>
            {`${formatDate(actual.hora)}, ${actual.hora.slice(11, 16)} hs`}
          </div>
        </div>

        {shown.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {shown.map((alert) => (
              <div key={alertTitle(alert) + alert.desde} style={{ display: "flex", flexDirection: "column", padding: "30px 36px", borderRadius: 28, background: LEVEL_COLORS[alert.nivel].background, color: LEVEL_COLORS[alert.nivel].text }}>
                <div style={{ display: "flex", fontSize: 46, fontWeight: 800, lineHeight: 1.15 }}>{alertTitle(alert)}</div>
                <div style={{ display: "flex", fontSize: 31, marginTop: 10 }}>{alertPeriod(alert)}</div>
              </div>
            ))}
          </div>
        )}

        {note && <div style={{ display: "flex", fontSize: 30, color: "#fcd34d" }}>{note}</div>}

        <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
          <SkyIcon sky={now.sky} size={190} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: 150, fontWeight: 800, lineHeight: 1 }}>{`${actual.temperatura}°`}</div>
            <div style={{ display: "flex", fontSize: 38, marginTop: 10 }}>{now.label}</div>
            <div style={{ display: "flex", fontSize: 31, color: "#94a3b8", marginTop: 6 }}>{`Sensación ${actual.sensacion}° · Ráfagas ${actual.rafagas} km/h`}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {days.map((day, i) => (
            <div key={day.fecha} style={{ display: "flex", alignItems: "center", padding: "20px 0", borderTop: "2px solid #1e293b", fontSize: 38 }}>
              <div style={{ display: "flex", width: 330, fontWeight: 800 }}>{i === 0 ? "Hoy" : formatDate(day.fecha)}</div>
              <SkyIcon sky={describeSky(day.codigo).sky} size={56} />
              <div style={{ display: "flex", flex: 1, marginLeft: 24, color: "#93c5fd" }}>{day.lluvia === null ? "" : `Lluvia ${day.lluvia}%`}</div>
              <div style={{ display: "flex", color: "#94a3b8" }}>{`${day.min}°`}</div>
              <div style={{ display: "flex", width: 110, justifyContent: "flex-end", fontWeight: 800 }}>{`${day.max}°`}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>reportesreconquista.com/clima</div>
          <div style={{ display: "flex", fontSize: 24, color: "#94a3b8" }}>Alertas: Servicio Meteorológico Nacional · Pronóstico: Open-Meteo</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      headers,
      fonts,
    },
  );
}
