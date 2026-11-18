import { ImageResponse } from "next/og";
import { routing } from "@/i18n/routing";
import { getStories, getStory } from "@/lib/gazette";
import { OG_COLORS, OG_SIZE, loadArchivo, publicDataUri } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "The Daily Llama";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getStories().map((story) => ({ locale, slug: story.slug }))
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const story = getStory(slug);
  const title = story?.meta.title ?? "The Daily Llama";
  const section = story?.meta.section;
  const art = story?.meta.art ? publicDataUri(`brand/mascot/${story.meta.art}`) : null;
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
          The Daily Llama
        </div>
        <div style={{ display: "flex", flex: 1, marginTop: 30, minHeight: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            {section ? (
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
                {section}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                fontSize: art ? 50 : 64,
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: -1,
                overflow: "hidden",
              }}
            >
              {title.length > 120 ? `${title.slice(0, 117)}…` : title}
            </div>
          </div>
          {art ? (
            // The pictures are 1024x1536 poses or a 1448x1086 scene: contain, never crop.
            <div
              style={{
                display: "flex",
                width: 380,
                marginLeft: 40,
                background: OG_COLORS.art,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img src={art} alt="" style={{ width: 380, height: 400, objectFit: "contain" }} />
            </div>
          ) : null}
        </div>
      </div>
    ),
    // An empty fonts list would stop ImageResponse using its built-in font.
    { ...OG_SIZE, ...(fonts.length ? { fonts } : {}) }
  );
}
