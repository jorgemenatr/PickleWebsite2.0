"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  computeProblemCost,
  EXAMPLE_INPUTS,
  type ProblemCostInputs,
  type ProblemCostKey,
} from "@/lib/problem-cost";

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const FIELDS: { key: ProblemCostKey; prefix?: string }[] = [
  { key: "people" },
  { key: "hoursPerDay" },
  { key: "hourlyCost", prefix: "$" },
  { key: "daysPerYear" },
  { key: "errorsPerMonth" },
  { key: "errorCost", prefix: "$" },
];

// Everything runs in the browser. Nothing is sent anywhere.
export function ProblemCost() {
  const t = useTranslations("LearnToolsProblemCost");
  const [inputs, setInputs] = useState<ProblemCostInputs>(EXAMPLE_INPUTS);
  const r = computeProblemCost(inputs);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Card>
        <CardContent className="space-y-5 pt-6">
          <h2 className="text-xl font-bold">{t("inputsHeading")}</h2>
          {FIELDS.map(({ key, prefix }) => {
            const flagged = r.flagged.includes(key);
            return (
              <div key={key} className="space-y-1">
                <Label htmlFor={`pc-${key}`}>{t(`label_${key}`)}</Label>
                <div className="flex items-center gap-2">
                  {prefix && <span aria-hidden="true">{prefix}</span>}
                  <Input
                    id={`pc-${key}`}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={inputs[key]}
                    aria-invalid={flagged || undefined}
                    aria-describedby={flagged ? `pc-${key}-note` : undefined}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                  />
                </div>
                {flagged && (
                  <p id={`pc-${key}-note`} className="text-sm text-muted-foreground">
                    {t("countsAsZero")}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div aria-live="polite" aria-atomic="true" className="space-y-2">
        <p className="text-lg">
          {t("resultLabel")}{" "}
          <span className="text-3xl font-bold">{money(r.total)}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {t("arithmetic", {
            people: r.values.people,
            hours: r.values.hoursPerDay,
            rate: money(r.values.hourlyCost),
            days: r.values.daysPerYear,
            labour: money(r.labour),
            errors: r.values.errorsPerMonth,
            errorCost: money(r.values.errorCost),
            errorsTotal: money(r.errors),
          })}
        </p>
        <p className="text-lg">
          {t("halfLine", { half: money(r.half) })}
        </p>
      </div>
    </div>
  );
}
