import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { ProblemCost } from "@/components/tools/problem-cost";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LearnToolsProblemCost" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function ProblemCostPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("LearnToolsProblemCost");

  return (
    <>
      <section className="border-b border-border py-12">
        <Container>
          <Button variant="ghost" size="sm" asChild className="mb-4">
            <Link href="/learn">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("backLink")}
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">{t("heading")}</h1>
          <p className="mt-2 text-muted-foreground max-w-2xl">{t("lede")}</p>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <ProblemCost />
        </Container>
      </section>

      <section className="border-t border-border py-12">
        <Container>
          <div className="mx-auto max-w-2xl space-y-8">
            <div>
              <h2 className="text-xl font-bold">{t("priceHeading")}</h2>
              {/* TODO(T-6651): John's two sentences are not built yet. Add
                  "We agree that one number with you before anything is built,
                  and it is the number: scope moves, the price does not." and
                  "When a problem is hard to measure, we agree how to measure
                  it first." once he confirms them (Growth sitting 12 Nov). */}
              <p className="mt-2 text-muted-foreground">{t("priceBody")}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold">{t("hoursHeading")}</h2>
              <p className="mt-2 text-muted-foreground">{t("hoursBody")}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold">{t("whoHeading")}</h2>
              <p className="mt-2 text-muted-foreground">{t("whoBody")}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-border bg-muted/50 py-12">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-bold">{t("closeHeading")}</h2>
            <p className="mt-2 text-muted-foreground">{t("closeBody")}</p>
            <Button className="mt-4" asChild>
              <Link href="/talk">{t("closeButton")}</Link>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
