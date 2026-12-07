"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Gem } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { planService } from "@/services/adminService";
import { useAuth } from "@/hooks/useAuth";
import QueryState from "@/ui/components/QueryState";
import { SectionTitle } from "@/ui/components/primitives";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/plans";
import { cn } from "@/lib/utils";

const tones = ["bg-aqua", "bg-lilac", "bg-peach", "bg-mint"];

export default function PricingView() {
  const t = useTranslations("pricing");
  const locale = useLocale();
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["plans"], queryFn: planService.list });
  const plans = query.data || [];
  return (
    <div className="grid gap-6">
      <SectionTitle title={t("title")} text={t("text")} />
      <QueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => query.refetch()} empty={!query.isLoading && plans.length === 0}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan, i) => {
            const current = user?.plan?.id === plan.id;
            const price = formatPrice(plan, locale);
            return (
              <article key={plan.id} className={cn("liquid-card glass flex flex-col rounded-xl p-6", current && "ring-2 ring-lilac-deep")}>
                <div className="flex items-start justify-between gap-3">
                  <span className={cn("grid size-11 place-items-center rounded-lg text-ink", tones[i % tones.length])}><Gem className="size-5" /></span>
                  {current && <Badge variant="lilac">{t("yourPlan")}</Badge>}
                </div>
                <h2 className="mt-4 text-xl font-semibold">{plan.name}</h2>
                {plan.description && <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>}
                <p className="mt-4 text-3xl font-bold tracking-tight">
                  {price || t("free")}
                  {price && <span className="text-sm font-semibold text-muted-foreground"> / {t(`period.${plan.billingPeriod}`)}</span>}
                </p>
                {plan.features.length > 0 && (
                  <ul className="mt-5 grid gap-2 text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-lilac-deep" />{feature}</li>
                    ))}
                  </ul>
                )}
                <p className="mt-auto pt-6 text-xs text-muted-foreground">{current ? t("currentHint") : t("contactHint")}</p>
              </article>
            );
          })}
        </div>
      </QueryState>
    </div>
  );
}
