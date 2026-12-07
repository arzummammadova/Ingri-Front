"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { adminService } from "@/services/adminService";
import { useCan } from "@/hooks/usePermissions";
import { notify } from "@/lib/toast";
import { formatDate } from "@/lib/plans";
import { avatarSrc, cn } from "@/lib/utils";
import QueryState from "@/ui/components/QueryState";
import Select from "@/ui/components/Select";
import { PersonAvatar } from "@/ui/components/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminUser, Permission } from "@/types";
import AdminGuard from "./AdminGuard";
import RoleBadge from "./RoleBadge";
import { useAdminLookups } from "./useAdminLookups";
import { useAdminError } from "./useAdminError";

type Override = "inherit" | "grant" | "revoke";

export default function UserDetailView({ id }: { id: string }) {
  return (
    <AdminGuard permission="users.read">
      <UserDetail id={id} />
    </AdminGuard>
  );
}

function UserDetail({ id }: { id: string }) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const query = useQuery({ queryKey: ["admin", "user", id], queryFn: () => adminService.user(id) });
  const { roles } = useAdminLookups();
  const user = query.data;
  return (
    <div className="grid gap-4">
      <Link href={routes.adminUsers} className="inline-flex w-fit items-center gap-2 text-sm font-semibold hover:underline">
        <ArrowLeft className="size-4" />{t("users.back")}
      </Link>
      <QueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => query.refetch()}>
        {user && (
          <>
            <section className="glass flex flex-col gap-4 rounded-xl p-6 sm:flex-row sm:items-center">
              <PersonAvatar src={avatarSrc(user)} alt={user.name} className="size-20 shrink-0" />
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-2xl font-semibold">{user.displayName || user.name}</h1>
                <p className="truncate text-sm text-muted-foreground">@{user.username || user.name} · {user.email}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <RoleBadge role={user.role} label={roles.find((r) => r.slug === user.role)?.name} />
                  <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">{user.plan?.name}</span>
                  <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">{user.activeLevel}</span>
                  <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">{user.xp} XP</span>
                  <span className="rounded-full bg-muted px-2.5 py-1">{t("user.joined", { date: formatDate(user.createdAt, locale) })}</span>
                  {!user.isVerified && <span className="rounded-full bg-peach px-2.5 py-1 font-semibold text-ink">{t("user.unverified")}</span>}
                </div>
              </div>
            </section>
            <div className="grid gap-4 lg:grid-cols-2">
              <RoleSection user={user} />
              <PlanSection user={user} />
            </div>
            <PermissionsSection user={user} />
          </>
        )}
      </QueryState>
    </div>
  );
}

function useSaveUser(id: string) {
  const client = useQueryClient();
  const { user: me } = useCan();
  const onError = useAdminError();
  const t = useTranslations("common");
  return {
    onSuccess: (next: AdminUser) => {
      client.setQueryData(["admin", "user", id], next);
      client.invalidateQueries({ queryKey: ["admin", "users"] });
      client.invalidateQueries({ queryKey: ["admin", "stats"] });
      if (me?.id === id) client.invalidateQueries({ queryKey: ["me"] });
      notify.success(t("saved"));
    },
    onError,
  };
}

function RoleSection({ user }: { user: AdminUser }) {
  const t = useTranslations("admin");
  const { can } = useCan();
  const { roles } = useAdminLookups();
  const [role, setRole] = useState(user.role);
  useEffect(() => setRole(user.role), [user.role]);
  const save = useMutation({ mutationFn: () => adminService.setRole(user.id, role), ...useSaveUser(user.id) });
  const editable = can("users.update");
  const current = roles.find((r) => r.slug === role);
  return (
    <section className="glass grid content-start gap-3 rounded-xl p-6">
      <h2 className="font-semibold">{t("user.role")}</h2>
      <p className="text-sm text-muted-foreground">{t("user.roleText")}</p>
      <Select
        ariaLabel={t("user.role")}
        value={role}
        onChange={setRole}
        options={roles.map((r) => ({ value: r.slug, label: r.name, hint: r.system ? undefined : t("roles.custom") }))}
        className="w-full"
      />
      {current && <p className="text-xs text-muted-foreground">{current.description}</p>}
      {editable ? (
        <Button onClick={() => save.mutate()} disabled={save.isPending || role === user.role}>{t("user.saveRole")}</Button>
      ) : (
        <p className="text-xs text-muted-foreground">{t("readOnly")}</p>
      )}
    </section>
  );
}

function toDateInput(value: string | null | undefined) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function PlanSection({ user }: { user: AdminUser }) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const { can } = useCan();
  const { plans } = useAdminLookups();
  const defaultPlan = plans.find((p) => p.isDefault);
  const [planId, setPlanId] = useState(user.plan?.id || "");
  const [expires, setExpires] = useState(toDateInput(user.plan?.expiresAt));
  useEffect(() => {
    setPlanId(user.plan?.id || "");
    setExpires(toDateInput(user.plan?.expiresAt));
  }, [user.plan?.id, user.plan?.expiresAt]);
  const saveHandlers = useSaveUser(user.id);
  const save = useMutation({
    mutationFn: (body: { plan: string | null; expiresAt?: string | null }) => adminService.setPlan(user.id, body),
    ...saveHandlers,
  });
  const editable = can("users.update");
  const selected = plans.find((p) => p.id === planId);
  const isDefault = selected?.isDefault ?? false;
  const minDate = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  return (
    <section className="glass grid content-start gap-3 rounded-xl p-6">
      <h2 className="font-semibold">{t("user.plan")}</h2>
      <p className="text-sm text-muted-foreground">
        {user.plan?.expiresAt ? t("user.planUntil", { plan: user.plan.name, date: formatDate(user.plan.expiresAt, locale) }) : t("user.planCurrent", { plan: user.plan?.name || "—" })}
      </p>
      <Select
        ariaLabel={t("user.plan")}
        value={planId}
        onChange={setPlanId}
        options={plans.map((p) => ({ value: p.id, label: p.name, hint: p.isDefault ? t("plans.default") : !p.active ? t("plans.inactive") : undefined }))}
        className="w-full"
      />
      {!isDefault && (
        <label className="grid gap-2 text-sm font-semibold">
          {t("user.expires")}
          <Input type="date" min={minDate} value={expires} onChange={(e) => setExpires(e.target.value)} />
          <span className="text-xs font-normal text-muted-foreground">{t("user.expiresHint")}</span>
        </label>
      )}
      {editable ? (
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => save.mutate({ plan: planId || null, expiresAt: !isDefault && expires ? new Date(`${expires}T23:59:59`).toISOString() : null })}
            disabled={save.isPending || !planId}
          >
            {t("user.savePlan")}
          </Button>
          {defaultPlan && user.assignedPlan && (
            <Button variant="outline" onClick={() => save.mutate({ plan: null })} disabled={save.isPending}>{t("user.resetPlan")}</Button>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">{t("readOnly")}</p>
      )}
    </section>
  );
}

function PermissionsSection({ user }: { user: AdminUser }) {
  const t = useTranslations("admin");
  const { can } = useCan();
  const { roles, permissions } = useAdminLookups();
  const initial = useMemo(() => {
    const map: Record<string, Override> = {};
    for (const p of user.permissionOverrides.grant) map[p] = "grant";
    for (const p of user.permissionOverrides.revoke) map[p] = "revoke";
    return map;
  }, [user.permissionOverrides]);
  const [overrides, setOverrides] = useState<Record<string, Override>>(initial);
  useEffect(() => setOverrides(initial), [initial]);
  const save = useMutation({
    mutationFn: () => {
      const entries = Object.entries(overrides) as [Permission, Override][];
      return adminService.setPermissions(user.id, {
        grant: entries.filter(([, v]) => v === "grant").map(([k]) => k),
        revoke: entries.filter(([, v]) => v === "revoke").map(([k]) => k),
      });
    },
    ...useSaveUser(user.id),
  });
  const rolePerms = new Set(user.role === "admin" ? permissions : roles.find((r) => r.slug === user.role)?.permissions || []);
  const editable = can("users.permissions") && user.role !== "admin";
  const norm = (o: Record<string, Override>) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
  const dirty = norm(overrides) !== norm(initial);
  const states: Override[] = ["inherit", "grant", "revoke"];
  return (
    <section className="glass grid gap-4 rounded-xl p-6">
      <div>
        <h2 className="font-semibold">{t("user.permissions")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{user.role === "admin" ? t("user.adminAll") : t("user.permissionsText")}</p>
      </div>
      <ul className="grid gap-2">
        {permissions.map((perm) => {
          const value = overrides[perm] || "inherit";
          const effective = user.permissions?.includes(perm);
          return (
            <li key={perm} className="flex flex-col gap-2 rounded-xl border border-border/60 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{t(`perm.${perm.replace(".", "_")}` as "perm.users_read")}</span>
                <span className="block text-xs text-muted-foreground">
                  <code>{perm}</code> · {rolePerms.has(perm) ? t("user.fromRole") : t("user.notInRole")} · {effective ? t("user.effectiveOn") : t("user.effectiveOff")}
                </span>
              </span>
              <div role="radiogroup" aria-label={perm} className="flex shrink-0 gap-1 rounded-full bg-muted p-1">
                {states.map((state) => (
                  <button
                    key={state}
                    type="button"
                    role="radio"
                    aria-checked={value === state}
                    disabled={!editable}
                    onClick={() =>
                      setOverrides((o) => {
                        const next = { ...o };
                        if (state === "inherit") delete next[perm];
                        else next[perm] = state;
                        return next;
                      })
                    }
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60",
                      value === state && (state === "grant" ? "bg-mint text-ink" : state === "revoke" ? "bg-peach text-ink" : "bg-card"),
                    )}
                  >
                    {t(`user.${state}`)}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      {editable && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => save.mutate()} disabled={save.isPending || !dirty}>{t("user.savePermissions")}</Button>
          {dirty && <Button variant="outline" onClick={() => setOverrides(initial)}>{t("user.undo")}</Button>}
        </div>
      )}
    </section>
  );
}
