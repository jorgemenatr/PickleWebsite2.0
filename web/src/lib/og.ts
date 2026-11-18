import fs from "fs";
import path from "path";

export const OG_SIZE = { width: 1200, height: 630 };

// Design tokens from src/app/globals.css.
export const OG_COLORS = {
  paper: "#f7f5ec", // --news-paper
  ink: "#231f20", // --news-ink (--pl-ink-900)
  red: "#d9403a", // --news-red (--pl-coral-700)
  muted: "#5e5f5a",
  art: "#d9d3c3",
};

type OgFont = { name: string; data: ArrayBuffer; weight: 800 | 900; style: "normal" };

/**
 * Archivo (the Daily Llama masthead and headline face, see globals.css), as a
 * font file. next/font cannot be used inside ImageResponse, so the file is
 * fetched from Google Fonts when the image is built. If the fetch fails the
 * image is still made, in ImageResponse's built-in sans (Noto Sans).
 */
export async function loadArchivo(): Promise<OgFont[]> {
  try {
    // An old user agent makes Google Fonts answer with plain TrueType files.
    const css = await (
      await fetch("https://fonts.googleapis.com/css2?family=Archivo:wght@800", {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.24 Safari/534.24" },
      })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return [];
    const res = await fetch(url);
    if (!res.ok) return [];
    return [{ name: "Archivo", data: await res.arrayBuffer(), weight: 800, style: "normal" }];
  } catch {
    return [];
  }
}

/** A file under public/ as a data URI, for use inside an ImageResponse. */
export function publicDataUri(rel: string): string {
  const file = path.join(process.cwd(), "public", rel);
  const mime = rel.endsWith(".svg") ? "image/svg+xml" : "image/png";
  return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
}
