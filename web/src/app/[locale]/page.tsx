import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Section, SectionHead } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Eyebrow, Stamp } from "@/components/brand";
import { HeroVisual } from "@/components/page/hero-visual";
import { getAllContent } from "@/lib/content";
import { getTranslations, setRequestLocale } from "next-intl/server";

const clientLogos = [
  { name: "Kroger", src: "/clients/kroger.svg", width: 120, height: 40 },
  { name: "Anaconda", src: "/clients/anaconda.svg", width: 140, height: 40 },
  { name: "CBTS", src: "/clients/cbts.webp", width: 100, height: 40, invert: true },
  { name: "Stacking Projects", src: "/clients/stacking-projects.png", width: 140, height: 40, invert: true },
  { name: "REPS", src: "/clients/reps.jpeg", width: 100, height: 40 },
  { name: "Torq Logistics", src: "/clients/torq-logistics.svg", width: 120, height: 40 },
  { name: "Buffalo Rail", src: "/clients/buffalo-rail.svg", width: 160, height: 40 },
];

const serviceLinks = [
  "/services/research",
  "/services/implementation",
  "/services/partnership",
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("HomePage");
  const caseStudies = getAllContent("case-studies").slice(0, 3);

  const whyNow = [1, 2, 3, 4, 5, 6].map((n) => ({
    title: t(`whyNowCard${n}Title` as "whyNowCard1Title"),
    text: t(`whyNowCard${n}Text` as "whyNowCard1Text"),
  }));

  const dontDo = [1, 2, 3, 4, 5].map((n) =>
    t(`whatWeDontDoItem${n}` as "whatWeDontDoItem1")
  );

  const actuallyDo = [1, 2, 3].map((n) => ({
    title: t(`whatWeActuallyDoCard${n}Title` as "whatWeActuallyDoCard1Title"),
    text: t(`whatWeActuallyDoCard${n}Text` as "whatWeActuallyDoCard1Text"),
    href: serviceLinks[n - 1],
  }));

  const risks = [
    { title: t("riskOperationalTitle"), text: t("riskOperationalText") },
    { title: t("riskPeopleTitle"), text: t("riskPeopleText") },
    { title: t("riskCompetitiveTitle"), text: t("riskCompetitiveText") },
  ];

  const stats = [
    { value: "50%", label: t("statsFreeLabel") },
    { value: "17", label: t("statsDiagLabel") },
    { value: "$80M+", label: t("statsPlatformLabel") },
    { value: "−45%", label: t("statsHireLabel") },
  ];

  const bentoTones = [
    "bg-pickle text-white border-ink lg:col-span-2 lg:row-span-2",
    "bg-lime-loud text-pickle-deep border-ink",
    "bg-white text-ink border-ink",
  ];

  return (
    <>
      {/* Hero: split, product on the right */}
      <section className="relative overflow-hidden border-b-[1.5px] border-ink py-[clamp(48px,7vw,104px)]">
        <div aria-hidden className="pl-dots pl-dots-fade pointer-events-none absolute inset-0 opacity-70" />
        <div className="pl-container relative grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
          <div className="grid justify-items-start gap-7">
            <div className="pl-rise inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-white px-3.5 py-1.5">
              <span className="size-2 rounded-full bg-pickle" />
              <Eyebrow className="text-ink">{t("heroEyebrow")}</Eyebrow>
            </div>
            <h1 className="pl-display pl-rise" style={{ animationDelay: "60ms" }}>
              {t("heroLine1")}{" "}
              <span className="pl-marker text-pickle">{t("heroProblems")} {t("heroLine2")}</span>{" "}
              {t("heroLine3")}{" "}
              <span className="pl-marker text-pickle">{t("heroCheaperToFix")}</span>{" "}
              {t("heroLine4")}
            </h1>
            <p className="pl-lede pl-rise max-w-[520px] text-ink-muted" style={{ animationDelay: "120ms" }}>
              {t("heroSubLine1")}
            </p>
            <div className="pl-rise flex flex-wrap gap-3" style={{ animationDelay: "180ms" }}>
              <Button size="lg" asChild>
                <Link href="/talk">
                  {t("heroCtaPrimary")} <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#guarantee">{t("heroCtaSecondary")}</Link>
              </Button>
            </div>
          </div>
          <div className="pl-rise" style={{ animationDelay: "240ms" }}>
            <HeroVisual
              beforeLabel={t("visualBefore")}
              afterLabel={t("visualAfter")}
              beforeNote={t("ticketDiagnosis")}
              afterNote={t("ticketResult")}
            />
          </div>
        </div>
      </section>

      {/* Client logos: slow marquee */}
      <section className="overflow-hidden border-b-[1.5px] border-ink bg-white py-7">
        <p className="mb-5 text-center font-condensed text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
          {t("clientLogosLabelShort")}
        </p>
        <div className="pl-marquee-mask">
          <div className="pl-marquee gap-14 pr-14">
            {[0, 1].map((dup) =>
              clientLogos.map((logo) => (
                <Image
                  key={`${dup}-${logo.name}`}
                  src={logo.src}
                  alt={dup === 0 ? logo.name : ""}
                  aria-hidden={dup === 1}
                  width={logo.width}
                  height={logo.height}
                  className={`h-9 w-auto flex-none object-contain opacity-70 grayscale transition duration-[var(--dur-base)] hover:opacity-100 hover:grayscale-0 ${
                    logo.invert ? "invert" : ""
                  }`}
                />
              ))
            )}
          </div>
        </div>
      </section>

      {/* The numbers, up front */}
      <section className="border-b-[1.5px] border-ink bg-ink text-paper">
        <div className="pl-container grid grid-cols-2 lg:grid-cols-4">
          {stats.map((st, i) => (
            <div
              key={st.value}
              className={`grid gap-2 px-1 py-9 sm:px-6 ${i % 2 === 1 ? "" : "border-r border-white/15"} ${
                i < 2 ? "border-b border-white/15 lg:border-b-0" : ""
              } lg:border-r lg:last:border-r-0`}
            >
              <span className="pl-figure text-[clamp(2.25rem,1.4rem+3vw,4rem)] font-semibold leading-none text-lime-bright">
                {st.value}
              </span>
              <span className="max-w-[16ch] text-sm leading-snug text-llama">{st.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* The guarantee */}
      <Section id="guarantee" tone="loud" className="border-t-0">
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-4">
            <Eyebrow className="text-pickle-deep">{t("guaranteeTitle")}</Eyebrow>
            <p className="font-display text-[clamp(2.5rem,1.2rem+5.5vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-pickle-deep text-balance">
              {t("guaranteeHeadline")}
            </p>
          </div>
          <p className="max-w-[420px] text-[19px] leading-snug text-pickle-deep">
            {t("guaranteeLine1")} {t("guaranteeLine2")}
          </p>
        </div>
      </Section>

      {/* Why this is possible now: a ruled list, not a grid of boxes */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead align="left" eyebrow={t("whyNowTitle")} title={t("whyNowSubtitle")} className="mb-0" />
          </div>
          <ol className="border-t-[1.5px] border-ink">
            {whyNow.map((item, i) => (
              <li
                key={item.title}
                className="pl-row-hover grid grid-cols-[3.25rem_1fr] gap-x-4 gap-y-1 border-b border-rule px-1 py-6"
              >
                <span className="pl-figure text-2xl font-semibold leading-none text-pickle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="grid gap-1.5">
                  <h3 className="pl-h3">{item.title}</h3>
                  <p className="text-[15px] leading-normal text-ink-muted">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* What we don't do + the promise label */}
      <Section tone="subtle">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="grid gap-5">
            <Eyebrow>{t("whatWeDontDoTitle")}</Eyebrow>
            <h2 className="pl-h2">{t("whatWeDontDoSubtitle")}</h2>
            <ul className="grid gap-3">
              {dontDo.map((item) => (
                <li key={item} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-dashed border-rule-strong pb-3">
                  <Eyebrow className="text-coral">{t("whatWeDontDoPrefix")}</Eyebrow>
                  <span className="text-[1.15rem] font-semibold">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pl-label-card border-ink shadow-[8px_8px_0_var(--pl-pickle-600)]">
            <div className="pl-label-head">
              <span>{t("ourPromiseTitle")}</span>
            </div>
            <div className="grid gap-4 p-8">
              <p className="text-lg text-ink-muted">
                {t("ourPromiseLine1")} {t("ourPromiseLine2")}
              </p>
              <p className="font-display text-4xl font-extrabold leading-none tracking-[-0.03em] text-pickle">
                {t("ourPromisePrice")}
              </p>
              <div>
                <Button variant="secondary" asChild>
                  <Link href="/services">{t("ourPromiseCta")}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Three ways in: numbered path, the middle one inverted */}
      <Section>
        <SectionHead
          align="left"
          eyebrow={t("whatWeActuallyDoTitle")}
          title={t("whatWeActuallyDoHeadline")}
        />
        <div className="grid gap-5 md:grid-cols-3">
          {actuallyDo.map((item, i) => {
            const dark = i === 1;
            return (
              <div
                key={item.title}
                className={`pl-card flex flex-col gap-4 p-7 ${dark ? "!border-ink !bg-ink text-white md:-translate-y-4" : "!border-ink"}`}
              >
                <span
                  className={`pl-figure flex size-11 items-center justify-center rounded-full text-lg font-semibold ${
                    dark ? "bg-lime-bright text-pickle-darkest" : "bg-lime-loud text-pickle-deep"
                  }`}
                >
                  {i + 1}
                </span>
                <h3 className="pl-h3 text-[1.5rem]">{item.title}</h3>
                <p className={`text-[15px] leading-normal ${dark ? "text-llama" : "text-ink-muted"}`}>{item.text}</p>
                <Link
                  href={item.href}
                  className={`mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-bold hover:underline ${
                    dark ? "text-lime-bright" : "text-pickle-deep"
                  }`}
                >
                  {t("learnMore")} <ArrowRight className="size-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Real results: bento */}
      <Section tone="subtle">
        <SectionHead
          align="left"
          eyebrow={t("realResultsTitle")}
          title={t("realResultsHeadline")}
          sub={t("realResultsSub")}
        />
        <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
          {caseStudies.map((study, i) => {
            const headline = study.meta.metrics?.[0];
            const big = i === 0;
            return (
              <Link
                key={study.slug}
                href={`/proof/${study.slug}`}
                className={`group flex flex-col gap-4 rounded-2xl border-[1.5px] shadow-[6px_6px_0_rgb(var(--shadow-color)/0.16)] ${big ? "min-h-[34rem] p-8 lg:min-h-0 lg:p-7" : "p-6 lg:p-7"} transition-transform duration-[var(--dur-base)] hover:-translate-x-0.5 hover:-translate-y-0.5 ${bentoTones[i] ?? bentoTones[2]}`}
              >
                <Eyebrow tone="inverse" className={big ? "text-lime-bright" : "text-pickle-deep/80"}>
                  {study.meta.client || study.meta.industry}
                </Eyebrow>
                <h3 className={`font-display font-extrabold leading-[1.02] tracking-[-0.03em] ${big ? "text-[clamp(2.25rem,1.2rem+2vw,2.75rem)]" : "text-[1.35rem] lg:text-[1.5rem]"}`}>
                  {study.meta.title}
                </h3>
                {headline ? (
                  <div className="mt-auto grid gap-1">
                    <span className={`pl-figure font-semibold leading-none ${big ? "text-[clamp(5.5rem,2rem+5vw,6.5rem)] text-lime-bright" : "text-4xl lg:text-5xl"}`}>
                      {headline.value}
                    </span>
                    <span className={`font-condensed text-sm font-semibold uppercase tracking-[0.06em] ${big ? "text-white/80" : "opacity-70"}`}>
                      {headline.label}
                    </span>
                  </div>
                ) : null}
                <p className={`text-[15px] leading-normal ${big ? "text-white/85" : "opacity-80"}`}>
                  {study.meta.result || study.meta.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold group-hover:underline">
                  {t("readCaseStudy")} <ArrowRight className="size-4" />
                </span>
              </Link>
            );
          })}
        </div>
        <div className="mt-10">
          <Button variant="outline" asChild>
            <Link href="/proof">
              {t("viewAllCaseStudies")} <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>

      {/* What you're risking */}
      <Section>
        <SectionHead align="left" eyebrow={t("risksTitle")} title={t("risksSubtitle")} className="max-w-[760px]" />
        <div className="grid gap-5 md:grid-cols-3">
          {risks.map((risk, i) => (
            <div
              key={risk.title}
              className="pl-card flex flex-col items-start gap-3 p-7"
              style={{ transform: `rotate(${[-1, 0.8, -0.6][i]}deg)` }}
            >
              <Stamp tilt={[-4, 3, -2][i]}>{t("riskStamp")}</Stamp>
              <h3 className="pl-h3 text-[1.5rem]">{risk.title}</h3>
              <p className="text-[15px] leading-normal text-ink-muted">{risk.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Closing CTA */}
      <Section tone="inverse" className="relative overflow-hidden">
        <div aria-hidden className="pl-dots pointer-events-none absolute inset-0 opacity-[0.12]" />
        <div className="relative grid items-end gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="grid gap-5">
            <Eyebrow tone="lime">{t("ctaTitle")}</Eyebrow>
            <h2 className="font-display text-[clamp(2.25rem,1.2rem+4.5vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-white text-balance">
              {t("ctaLine1")}
            </h2>
          </div>
          <div className="grid justify-items-start gap-5">
            <p className="text-[18px] leading-relaxed text-llama">
              {t("ctaLine2")} {t("ctaLine3")}
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/talk">
                {t("ctaButton")} <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
