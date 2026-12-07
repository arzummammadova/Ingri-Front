"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { adminNav, routes } from "@/config/routes";
import { useCan } from "@/hooks/usePermissions";
import { cn } from "@/lib/utils";
import AdminGuard from "./AdminGuard";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const { can } = useCan();
  const items = adminNav.filter((item) => can(item.permission));
  const isActive = (href: string) => (href === routes.admin ? pathname === href : pathname.startsWith(href));
  return (
    <AdminGuard permission="admin.access">
      <div className="grid gap-6">
        <nav aria-label={t("nav")} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition",
                isActive(item.href) ? "bg-lilac text-ink" : "bg-card hover:bg-muted",
              )}
            >
              {t(`tabs.${item.key}`)}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </AdminGuard>
  );
}
