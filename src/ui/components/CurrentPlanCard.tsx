"use client";

import { Check, Gem } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, formatPrice } from "@/lib/plans";
import { cn } from "@/lib/utils";

/** The signed-in user's current plan (profile + settings). */
export default function CurrentPlanCard({ className }: { className?: string }) {
  const t = useTranslations("pricing");
  const locale = useLocale();
  const { user } = useAuth();
  const plan = user?.plan;
  if (!plan) return null;
  const price = formatPrice(plan, locale);
  return (
    <section className={cn("glass rounded-xl p-6", className)} aria-labelledby="current-plan-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-lg bg-peach text-ink"><Gem className="size-5" /></span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{t("currentPlan")}</p>
            <h2 id="current-plan-title" className="text-lg font-semibold">{plan.name}</h2>
          </div>
        </div>
        <p className="text-sm font-semibold">
          {price ? <>{price}<span className="text-muted-foreground"> / {t(`period.${plan.billingPeriod}`)}</span></> : t("free")}
        </p>
      </div>
      {plan.expiresAt && <p className="mt-3 text-sm text-muted-foreground">{t("validUntil", { date: formatDate(plan.expiresAt, locale) })}</p>}
      {plan.features.length > 0 && (
        <ul className="mt-4 grid gap-1.5 text-sm sm:grid-cols-2">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-lilac-deep" />{feature}</li>
          ))}
        </ul>
      )}
      <Link href={routes.pricing} className="mt-4 inline-flex text-sm font-semibold hover:underline">{t("seeAll")}</Link>
    </section>
  );
}
