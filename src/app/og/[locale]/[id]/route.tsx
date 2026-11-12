import { ImageResponse } from "next/og";
import { isLocale, routeById, routes, locales } from "@/content/routes";
import { getPage } from "@/content/pages";
import { readFile } from "node:fs/promises";
import path from "node:path";
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => routes.map((r) => ({ locale, id: r.id })));
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; id: string }> },
) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !routeById(id))
    return new Response("Not found", { status: 404 });
  const page = getPage(locale, id);
  const font = await readFile(
    path.join(process.cwd(), "public/fonts/Manrope-Regular.ttf"),
  );
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#FAF7F1",
        color: "#302E2B",
        padding: "60px 72px",
        borderTop: "12px solid #A86658",
        fontFamily: "Manrope",
      }}
    >
      <div style={{ fontSize: 27, display: "flex" }}>
        Dr. Nikolay Stanev · Dentiko · Varna
      </div>
      <div
        style={{
          fontSize: page.h1.length > 65 ? 45 : 58,
          lineHeight: 1.2,
          letterSpacing: -1,
          display: "flex",
          maxWidth: 1056,
        }}
      >
        {page.h1}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 21,
          color: "#6D625A",
        }}
      >
        <span>{getPage(locale, "home").eyebrow}</span>
        <span>{locale.toUpperCase()} · +359 898 580 098</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Manrope",
          data: font.buffer.slice(
            font.byteOffset,
            font.byteOffset + font.byteLength,
          ) as ArrayBuffer,
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
