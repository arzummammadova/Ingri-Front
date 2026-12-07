"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { adminService, type UserListParams } from "@/services/adminService";
import DataTable, { EmptyState, type DataTableColumn } from "@/ui/components/DataTable";
import Select from "@/ui/components/Select";
import { SectionTitle } from "@/ui/components/primitives";
import { Input } from "@/components/ui/input";
import { avatarSrc } from "@/lib/utils";
import { formatDate } from "@/lib/plans";
import type { AdminUser } from "@/types";
import AdminGuard from "./AdminGuard";
import RoleBadge from "./RoleBadge";
import { useAdminLookups } from "./useAdminLookups";

export default function UsersView() {
  return (
    <AdminGuard permission="users.read">
      <UsersTable />
    </AdminGuard>
  );
}

function UsersTable() {
  const t = useTranslations("admin");
  const locale = useLocale();
  const { roles, plans } = useAdminLookups();
  const [search, setSearch] = useState("");
  const [params, setParams] = useState<Required<Pick<UserListParams, "page" | "limit" | "sort" | "order">> & UserListParams>({ page: 1, limit: 24, sort: "created", order: "desc", q: "", role: "", plan: "" });
  // Debounce the search box.
  useEffect(() => {
    const id = setTimeout(() => setParams((p) => (p.q === search.trim() ? p : { ...p, q: search.trim(), page: 1 })), 300);
    return () => clearTimeout(id);
  }, [search]);
  const query = useQuery({ queryKey: ["admin", "users", params], queryFn: () => adminService.users(params), placeholderData: keepPreviousData });
  const data = query.data;
  const roleName = (slug: string) => roles.find((r) => r.slug === slug)?.name || slug;

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: "user",
      header: t("col.user"),
      primary: true,
      sortKey: "name",
      cell: (u) => (
        <span className="flex min-w-0 items-center gap-3">
          <img src={avatarSrc(u)} alt="" className="size-9 shrink-0 rounded-full object-cover" />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{u.displayName || u.name}</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">@{u.username || u.name}</span>
          </span>
        </span>
      ),
    },
    { id: "email", header: t("col.email"), sortKey: "email", cell: (u) => <span className="truncate">{u.email}</span> },
    { id: "role", header: t("col.role"), cell: (u) => <RoleBadge role={u.role} label={roleName(u.role)} /> },
    { id: "plan", header: t("col.plan"), cell: (u) => <span className="font-medium">{u.plan?.name || "—"}</span> },
    { id: "xp", header: t("col.xp"), sortKey: "xp", align: "right", hideOnMobile: true, cell: (u) => u.xp },
    { id: "created", header: t("col.joined"), sortKey: "created", cell: (u) => formatDate(u.createdAt, locale) },
  ];

  const href = (u: AdminUser) => `${routes.adminUsers}/${u.id}`;
  return (
    <div className="grid gap-4">
      <SectionTitle title={t("users.title")} text={t("users.text")} />
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{t("users.search")}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("users.search")} className="rounded-full pl-10 pr-10" />
          {search && (
            <button type="button" onClick={() => setSearch("")} aria-label={t("users.clear")} className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-muted">
              <X className="size-4" />
            </button>
          )}
        </label>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <Select
            ariaLabel={t("col.role")}
            value={params.role || "all"}
            onChange={(v) => setParams((p) => ({ ...p, role: v === "all" ? "" : v, page: 1 }))}
            options={[{ value: "all", label: t("users.allRoles") }, ...roles.map((r) => ({ value: r.slug, label: r.name }))]}
            className="w-full md:w-44"
          />
          <Select
            ariaLabel={t("col.plan")}
            value={params.plan || "all"}
            onChange={(v) => setParams((p) => ({ ...p, plan: v === "all" ? "" : v, page: 1 }))}
            options={[{ value: "all", label: t("users.allPlans") }, ...plans.map((pl) => ({ value: pl.slug, label: pl.name }))]}
            className="w-full md:w-44"
          />
        </div>
      </div>
      {query.isError ? (
        <div className="glass rounded-xl p-6 text-sm">{t("loadError")}</div>
      ) : (
        <DataTable
          rows={data?.items || []}
          columns={columns}
          getRowKey={(u) => u.id}
          loading={query.isLoading}
          fetching={query.isFetching}
          rowHref={href}
          renderLink={(to, children, className) => <Link href={to} className={className}>{children}</Link>}
          sort={{ sort: params.sort, order: params.order, onSort: (sort, order) => setParams((p) => ({ ...p, sort: sort as UserListParams["sort"] & string, order, page: 1 })) }}
          empty={<EmptyState title={t("users.empty")} />}
          pagination={data ? { page: data.page, pages: data.pages, total: data.total, limit: params.limit, onPage: (page) => setParams((p) => ({ ...p, page })), onLimit: (limit) => setParams((p) => ({ ...p, limit, page: 1 })) } : undefined}
        />
      )}
    </div>
  );
}
