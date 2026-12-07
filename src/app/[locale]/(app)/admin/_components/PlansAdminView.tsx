"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { adminService, type PlanInput } from "@/services/adminService";
import { notify } from "@/lib/toast";
import { formatPrice } from "@/lib/plans";
import { cn } from "@/lib/utils";
import QueryState from "@/ui/components/QueryState";
import Select from "@/ui/components/Select";
import { SectionTitle } from "@/ui/components/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BillingPeriod, Plan } from "@/types";
import AdminGuard from "./AdminGuard";
import { useAdminError } from "./useAdminError";

const PERIODS: BillingPeriod[] = ["free", "month", "year", "lifetime"];

export default function PlansAdminView() {
  return (
    <AdminGuard permission="plans.manage">
      <PlansAdmin />
    </AdminGuard>
  );
}

function PlansAdmin() {
  const t = useTranslations("admin");
  const pricing = useTranslations("pricing");
  const locale = useLocale();
  const client = useQueryClient();
  const onError = useAdminError();
  const query = useQuery({ queryKey: ["admin", "plans"], queryFn: adminService.plans });
  const [editing, setEditing] = useState<Plan | "new" | null>(null);
  const refresh = () => {
    client.invalidateQueries({ queryKey: ["admin", "plans"] });
    client.invalidateQueries({ queryKey: ["plans"] });
    client.invalidateQueries({ queryKey: ["admin", "stats"] });
    client.invalidateQueries({ queryKey: ["me"] });
  };
  const remove = useMutation({
    mutationFn: (plan: Plan) => adminService.deletePlan(plan.id),
    onSuccess: () => { refresh(); notify.success(t("plans.deleted")); },
    onError,
  });
  const plans = query.data || [];
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle title={t("plans.title")} text={t("plans.text")} />
        <Button onClick={() => setEditing("new")} className="mb-6"><Plus className="size-4" />{t("plans.new")}</Button>
      </div>
      <QueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => query.refetch()} empty={plans.length === 0}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => {
            const price = formatPrice(plan, locale);
            return (
              <article key={plan.id} className={cn("glass flex flex-col rounded-xl p-5", !plan.active && "opacity-70")}>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="mr-auto text-lg font-semibold">{plan.name}</h2>
                  {plan.isDefault && <Badge variant="mint">{t("plans.default")}</Badge>}
                  <Badge variant={plan.active ? "aqua" : "peach"}>{plan.active ? t("plans.active") : t("plans.inactive")}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground"><code>{plan.slug}</code> · {t("plans.users", { n: plan.users ?? 0 })} · #{plan.sortOrder}</p>
                <p className="mt-3 text-2xl font-bold">
                  {price || pricing("free")}
                  {price && <span className="text-sm font-semibold text-muted-foreground"> / {pricing(`period.${plan.billingPeriod}`)}</span>}
                </p>
                {plan.description && <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>}
                {plan.features.length > 0 && (
                  <ul className="mt-3 grid gap-1.5 text-sm">
                    {plan.features.map((f) => <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-lilac-deep" />{f}</li>)}
                  </ul>
                )}
                <div className="mt-auto flex gap-2 pt-5">
                  <Button size="sm" variant="outline" onClick={() => setEditing(plan)}><Pencil className="size-3.5" />{t("edit")}</Button>
                  {!plan.isDefault && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-danger"
                      disabled={remove.isPending}
                      onClick={() => { if (window.confirm(t("plans.confirmDelete", { name: plan.name }))) remove.mutate(plan); }}
                    >
                      <Trash2 className="size-3.5" />{t("delete")}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </QueryState>
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] w-[min(100%-2rem,34rem)] overflow-y-auto">
          {editing !== null && <PlanForm plan={editing === "new" ? null : editing} onDone={() => { setEditing(null); refresh(); }} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

function PlanForm({ plan, onDone }: { plan: Plan | null; onDone: () => void }) {
  const t = useTranslations("admin");
  const pricing = useTranslations("pricing");
  const common = useTranslations("common");
  const onError = useAdminError();
  const [name, setName] = useState(plan?.name || "");
  const [slug, setSlug] = useState(plan?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(plan));
  const [period, setPeriod] = useState<BillingPeriod>(plan?.billingPeriod || "month");
  const [active, setActive] = useState(plan?.active ?? true);
  const [isDefault, setIsDefault] = useState(plan?.isDefault ?? false);
  const save = useMutation({
    mutationFn: (body: PlanInput) => (plan ? adminService.updatePlan(plan.id, body) : adminService.createPlan(body)),
    onSuccess: () => { notify.success(common("saved")); onDone(); },
    onError,
  });
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    save.mutate({
      name: name.trim(),
      slug: slug.trim(),
      description: String(data.get("description") || "").trim(),
      price: period === "free" ? 0 : Number(data.get("price") || 0),
      currency: String(data.get("currency") || "AZN").trim().toUpperCase(),
      billingPeriod: period,
      features: String(data.get("features") || "").split("\n").map((f) => f.trim()).filter(Boolean),
      sortOrder: Number(data.get("sortOrder") || 0),
      active: isDefault ? true : active,
      isDefault,
    });
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <DialogTitle>{plan ? t("plans.editTitle") : t("plans.newTitle")}</DialogTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="plan-name">{t("plans.name")}</Label>
          <Input id="plan-name" value={name} required maxLength={60} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="plan-slug">{t("plans.slug")}</Label>
          <Input id="plan-slug" value={slug} required pattern="[a-z0-9-]{2,40}" onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase()); }} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="plan-description">{t("plans.description")}</Label>
        <Textarea id="plan-description" name="description" defaultValue={plan?.description} maxLength={300} rows={2} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="plan-price">{t("plans.price")}</Label>
          <Input id="plan-price" name="price" type="number" min={0} step="0.01" defaultValue={plan?.price ?? 0} disabled={period === "free"} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="plan-currency">{t("plans.currency")}</Label>
          <Input id="plan-currency" name="currency" defaultValue={plan?.currency || "AZN"} maxLength={3} minLength={3} required />
        </div>
        <div className="grid gap-2">
          <span className="text-sm font-semibold">{t("plans.period")}</span>
          <Select ariaLabel={t("plans.period")} value={period} onChange={setPeriod} options={PERIODS.map((p) => ({ value: p, label: pricing(`periodName.${p}`) }))} className="w-full" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="plan-features">{t("plans.features")}</Label>
        <Textarea id="plan-features" name="features" defaultValue={plan?.features.join("\n")} rows={4} placeholder={t("plans.featuresHint")} />
      </div>
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr] sm:items-end">
        <div className="grid gap-2">
          <Label htmlFor="plan-sort">{t("plans.sortOrder")}</Label>
          <Input id="plan-sort" name="sortOrder" type="number" step={1} defaultValue={plan?.sortOrder ?? 0} />
        </div>
        <div className="flex flex-wrap gap-3 pb-1">
          <label className="flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-sm">
            <input type="checkbox" checked={active || isDefault} disabled={isDefault} onChange={(e) => setActive(e.target.checked)} />{t("plans.active")}
          </label>
          <label className="flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-sm">
            <input type="checkbox" checked={isDefault} disabled={plan?.isDefault} onChange={(e) => setIsDefault(e.target.checked)} />{t("plans.default")}
          </label>
        </div>
      </div>
      {isDefault && <p className="text-xs text-muted-foreground">{t("plans.defaultHint")}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>{common("cancel")}</Button>
        <Button type="submit" disabled={save.isPending}>{common("save")}</Button>
      </div>
    </form>
  );
}
