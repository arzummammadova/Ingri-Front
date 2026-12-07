"use client";

import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { useCan } from "@/hooks/usePermissions";
import type { Permission } from "@/types";

/** Renders children only with the permission; otherwise a friendly "no access" card. The API enforces it too. */
export default function AdminGuard({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  const t = useTranslations("admin");
  const { can, isLoading, user } = useCan();
  if (isLoading || !user) {
    return <div className="grid gap-4"><div className="h-28 animate-pulse rounded-xl bg-card" /><div className="h-28 animate-pulse rounded-xl bg-card" /></div>;
  }
  if (!can(permission)) {
    return (
      <div className="glass mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl p-8 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-peach text-ink"><ShieldAlert className="size-6" /></span>
        <h1 className="text-lg font-semibold">{t("noAccessTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("noAccessText")}</p>
        <Link href={routes.home} className="text-sm font-semibold hover:underline">{t("backHome")}</Link>
      </div>
    );
  }
  return <>{children}</>;
}
