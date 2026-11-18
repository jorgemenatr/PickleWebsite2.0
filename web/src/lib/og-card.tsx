import { ImageResponse } from "next/og";
import { OG_COLORS, OG_SIZE, loadArchivo } from "@/lib/og";
import type { CardData } from "@/lib/og-card-data";

/** The share card for a case study or report: brand line, optional industry, title. */
export async function renderCard({ title, industry }: CardData, titleSize = 64) {
  const fonts = await loadArchivo();
  const family = fonts.length ? "Archivo" : "sans-serif";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: OG_COLORS.paper,
          color: OG_COLORS.ink,
          fontFamily: family,
          padding: "44px 60px 50px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 58,
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: 2,
            paddingBottom: 14,
            borderBottom: `4px solid ${OG_COLORS.ink}`,
          }}
        >
          PickleLlama
        </div>
        {title ? (
          <div style={{ display: "flex", flexDirection: "column", flex: 1, marginTop: 30, minHeight: 0 }}>
            {industry ? (
              <div
                style={{
                  display: "flex",
                  fontSize: 28,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: 3,
                  color: OG_COLORS.red,
                  marginBottom: 18,
                }}
              >
                {industry}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                fontSize: titleSize,
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: -1,
                overflow: "hidden",
              }}
            >
              {title}
            </div>
          </div>
        ) : null}
      </div>
    ),
    // An empty fonts list would stop ImageResponse using its built-in font.
    { ...OG_SIZE, ...(fonts.length ? { fonts } : {}) }
  );
}
