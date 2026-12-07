"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { adminService, type RoleInput } from "@/services/adminService";
import { notify } from "@/lib/toast";
import QueryState from "@/ui/components/QueryState";
import { SectionTitle } from "@/ui/components/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Permission, Role } from "@/types";
import AdminGuard from "./AdminGuard";
import { useAdminError } from "./useAdminError";

export default function RolesView() {
  return (
    <AdminGuard permission="roles.manage">
      <Roles />
    </AdminGuard>
  );
}

function Roles() {
  const t = useTranslations("admin");
  const client = useQueryClient();
  const onError = useAdminError();
  const query = useQuery({ queryKey: ["admin", "roles"], queryFn: adminService.roles });
  const [editing, setEditing] = useState<Role | "new" | null>(null);
  const refresh = () => {
    client.invalidateQueries({ queryKey: ["admin", "roles"] });
    client.invalidateQueries({ queryKey: ["admin", "permissions"] });
    client.invalidateQueries({ queryKey: ["admin", "users"] });
    client.invalidateQueries({ queryKey: ["me"] });
  };
  const remove = useMutation({
    mutationFn: (role: Role) => adminService.deleteRole(role.id),
    onSuccess: () => { refresh(); notify.success(t("roles.deleted")); },
    onError,
  });
  const roles = query.data?.items || [];
  const permissions = query.data?.permissions || [];
  const permLabel = (p: Permission) => t(`perm.${p.replace(".", "_")}` as "perm.users_read");
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle title={t("roles.title")} text={t("roles.text")} />
        <Button onClick={() => setEditing("new")} className="mb-6"><Plus className="size-4" />{t("roles.new")}</Button>
      </div>
      <QueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => query.refetch()}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((role) => (
            <article key={role.id} className="glass flex flex-col rounded-xl p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="mr-auto text-lg font-semibold">{role.name}</h2>
                {role.system ? <Badge variant="aqua">{t("roles.system")}</Badge> : <Badge variant="lilac">{t("roles.custom")}</Badge>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground"><code>{role.slug}</code> · {t("plans.users", { n: role.users ?? 0 })}</p>
              {role.description && <p className="mt-2 text-sm text-muted-foreground">{role.description}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {role.permissions.length ? role.permissions.map((p) => (
                  <span key={p} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{permLabel(p)}</span>
                )) : <span className="text-xs text-muted-foreground">{t("roles.noPermissions")}</span>}
              </div>
              <div className="mt-auto flex gap-2 pt-5">
                {role.slug === "admin" ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" />{t("roles.adminLocked")}</span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => setEditing(role)}><Pencil className="size-3.5" />{t("edit")}</Button>
                )}
                {!role.system && (
                  <Button size="sm" variant="ghost" className="text-danger" disabled={remove.isPending} onClick={() => { if (window.confirm(t("roles.confirmDelete", { name: role.name }))) remove.mutate(role); }}>
                    <Trash2 className="size-3.5" />{t("delete")}
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      </QueryState>
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] w-[min(100%-2rem,32rem)] overflow-y-auto">
          {editing !== null && (
            <RoleForm role={editing === "new" ? null : editing} permissions={permissions} permLabel={permLabel} onDone={() => { setEditing(null); refresh(); }} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RoleForm({ role, permissions, permLabel, onDone }: { role: Role | null; permissions: Permission[]; permLabel: (p: Permission) => string; onDone: () => void }) {
  const t = useTranslations("admin");
  const common = useTranslations("common");
  const onError = useAdminError();
  const [selected, setSelected] = useState<Permission[]>(role?.permissions || []);
  const save = useMutation({
    mutationFn: (body: RoleInput) => (role ? adminService.updateRole(role.id, body) : adminService.createRole(body)),
    onSuccess: () => { notify.success(common("saved")); onDone(); },
    onError,
  });
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body: RoleInput = { name: String(data.get("name")).trim(), description: String(data.get("description") || "").trim(), permissions: selected };
    if (!role) body.slug = String(data.get("slug")).trim().toLowerCase();
    save.mutate(body);
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <DialogTitle>{role ? t("roles.editTitle") : t("roles.newTitle")}</DialogTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="role-name">{t("plans.name")}</Label><Input id="role-name" name="name" defaultValue={role?.name} required maxLength={60} /></div>
        <div className="grid gap-2"><Label htmlFor="role-slug">{t("plans.slug")}</Label><Input id="role-slug" name="slug" defaultValue={role?.slug} required={!role} disabled={Boolean(role)} pattern="[a-z0-9-]{2,32}" /></div>
      </div>
      <div className="grid gap-2"><Label htmlFor="role-description">{t("plans.description")}</Label><Input id="role-description" name="description" defaultValue={role?.description} maxLength={200} /></div>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-semibold">{t("user.permissions")}</legend>
        {permissions.map((p) => (
          <label key={p} className="flex items-center gap-3 rounded-xl border border-border/60 px-3 py-2 text-sm">
            <input type="checkbox" checked={selected.includes(p)} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, p] : s.filter((x) => x !== p)))} />
            <span className="min-w-0"><span className="block font-semibold">{permLabel(p)}</span><code className="text-xs text-muted-foreground">{p}</code></span>
          </label>
        ))}
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone}>{common("cancel")}</Button>
        <Button type="submit" disabled={save.isPending}>{common("save")}</Button>
      </div>
    </form>
  );
}
