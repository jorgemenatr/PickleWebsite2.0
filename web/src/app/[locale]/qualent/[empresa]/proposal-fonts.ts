import { Bricolage_Grotesque, Figtree, Caveat } from "next/font/google";

/*
 * Type for the Qualent proposal template only. The variables are set on the
 * template's root element, so no other page picks them up.
 *
 * Not preloaded: this module is part of the [empresa] route, which also serves
 * the companies still on the earlier design, and those pages do not use these
 * faces.
 */
export const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  preload: false,
});

export const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

export const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  preload: false,
});
