import type { Plan } from "@/types";

export function intlLocale(locale: string) {
  return locale === "az" ? "az-Latn-AZ" : locale;
}

/** "9,90 ₼" style price; free plans return null so callers can show their own "Free" label. */
export function formatPrice(plan: Pick<Plan, "price" | "currency">, locale: string) {
  if (!plan.price) return null;
  try {
    return new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: plan.currency || "AZN", maximumFractionDigits: 2 }).format(plan.price);
  } catch {
    return `${plan.price} ${plan.currency}`;
  }
}

export function formatDate(value: string | null | undefined, locale: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}
