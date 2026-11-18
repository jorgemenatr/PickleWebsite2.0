import { ImageResponse } from "next/og";
import { OG_COLORS, OG_SIZE, publicDataUri } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "PickleLlama";

// The wordmark is hand-lettered, so it is the SVG, as on the site (components/brand/wordmark.tsx).
export default function Image() {
  const wordmark = publicDataUri("brand/logo/wordmark.svg");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: OG_COLORS.paper,
        }}
      >
        <img src={wordmark} alt="PickleLlama" width={900} height={141} />
      </div>
    ),
    { ...OG_SIZE }
  );
}
