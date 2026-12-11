import Image from "next/image";
import { Check } from "lucide-react";

const COLS = ["A", "B", "C", "D", "E", "F"];
const ROWS: (string | { err: string })[][] = [
  ["1042", "12.5", "NYC", "7", "40", "n/a"],
  ["1043", "8", { err: "#REF!" }, "7", "—", "11"],
  ["1044", "12.5", "LAX", { err: "#N/A" }, "40", "9"],
  ["1045", "6", "NYC", "7", "—", "—"],
  ["1046", "12.5", { err: "#REF!" }, "3", "18", "n/a"],
  ["1047", "9", "LAX", "7", "40", "11"],
];
const BARS = [34, 48, 41, 62, 55, 78, 90];

/**
 * Decorative product picture for the home hero: the spreadsheet the client has
 * today, and what replaces it. Pure markup, no images but the mascot.
 */
export function HeroVisual({
  beforeLabel,
  afterLabel,
  beforeNote,
  afterNote,
}: {
  beforeLabel: string;
  afterLabel: string;
  beforeNote: string;
  afterNote: string;
}) {
  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[600px] sm:h-[520px]" aria-hidden>
      <Image
        src="/brand/mascot/pose-labcoat.png"
        alt=""
        width={1024}
        height={1536}
        priority
        className="pl-float absolute -right-4 -top-10 z-0 h-[250px] w-auto sm:-right-10 sm:h-[300px]"
        style={{ ["--r" as string]: "0deg" }}
      />

      {/* Before: the spreadsheet */}
      <div
        className="absolute left-0 top-10 z-10 w-[82%] overflow-hidden rounded-xl border-[1.5px] border-ink bg-white shadow-[6px_6px_0_rgb(var(--shadow-color)/0.14)]"
        style={{ transform: "rotate(-3deg)" }}
      >
        <div className="flex items-center justify-between border-b-[1.5px] border-ink bg-paper-deep px-3 py-2">
          <span className="font-mono text-[11px] text-ink-muted">FINAL_v7_REAL (2).xlsx</span>
          <span className="font-condensed text-[11px] font-semibold uppercase tracking-[0.06em] text-coral">
            {beforeLabel}
          </span>
        </div>
        <div className="grid grid-cols-[1.6rem_repeat(6,1fr)] border-l border-t border-rule">
          <div className="pl-sheet-cell pl-sheet-head" />
          {COLS.map((c) => (
            <div key={c} className="pl-sheet-cell pl-sheet-head">
              {c}
            </div>
          ))}
          {ROWS.map((row, r) => (
            <div key={r} className="contents">
              <div className="pl-sheet-cell pl-sheet-head">{r + 1}</div>
              {row.map((cell, c) =>
                typeof cell === "string" ? (
                  <div key={c} className="pl-sheet-cell">
                    {cell}
                  </div>
                ) : (
                  <div key={c} className="pl-sheet-cell pl-sheet-err">
                    {cell.err}
                  </div>
                )
              )}
            </div>
          ))}
        </div>
        <p className="border-t border-rule px-3 py-2 text-[12px] text-ink-muted">{beforeNote}</p>
      </div>

      {/* After: what replaces it */}
      <div
        className="absolute bottom-0 right-0 z-20 w-[68%] overflow-hidden rounded-xl border-[1.5px] border-ink bg-white shadow-[6px_6px_0_var(--pl-pickle-600)]"
        style={{ transform: "rotate(2deg)" }}
      >
        <div className="flex items-center justify-between border-b-[1.5px] border-ink bg-pickle px-3 py-2 text-white">
          <span className="font-condensed text-[11px] font-semibold uppercase tracking-[0.06em]">
            {afterLabel}
          </span>
          <span className="flex items-center gap-1 font-mono text-[11px]">
            <span className="size-1.5 rounded-full bg-lime-bright" /> live
          </span>
        </div>
        <div className="grid gap-3 p-3.5">
          <p className="font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.03em] text-pickle">
            {afterNote}
          </p>
          <div className="flex h-14 items-end gap-1.5">
            {BARS.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-[3px] bg-lime-loud"
                style={{ height: `${h}%`, background: i === BARS.length - 1 ? "var(--pl-pickle-600)" : undefined }}
              />
            ))}
          </div>
          <ul className="grid gap-1.5 font-mono text-[11px] text-ink">
            {["1042", "1043", "1044"].map((id) => (
              <li key={id} className="flex items-center justify-between rounded-md bg-lime-soft px-2 py-1.5">
                <span>#{id}</span>
                <span className="flex items-center gap-1 text-pickle-deep">
                  <Check className="size-3" strokeWidth={3} /> ok
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
