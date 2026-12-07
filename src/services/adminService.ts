import { api } from "./api";
import type { AdminUser, Paged, Permission, Plan, Role } from "@/types";

export type UserListParams = {
  page?: number;
  limit?: number;
  q?: string;
  role?: string;
  plan?: string;
  sort?: "created" | "name" | "email" | "xp" | "lastActive";
  order?: "asc" | "desc";
};

export type PlanInput = Partial<Omit<Plan, "id" | "users">>;
export type RoleInput = { slug?: string; name?: string; description?: string; permissions?: Permission[] };

const clean = (params: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== "" && value !== undefined && value !== null));

export const adminService = {
  stats: async () =>
    (await api.get<{ users: number; podcasts: number; grammar: number; listening: number; words: number; admins: number; plans: number }>("/admin/stats")).data,
  permissions: async () => (await api.get<{ permissions: Permission[]; roles: Role[] }>("/admin/permissions")).data,
  users: async (params: UserListParams) => (await api.get<Paged<AdminUser>>("/admin/users", { params: clean(params) })).data,
  user: async (id: string) => (await api.get<{ user: AdminUser }>(`/admin/users/${id}`)).data.user,
  setRole: async (id: string, role: string) => (await api.patch<{ user: AdminUser }>(`/admin/users/${id}/role`, { role })).data.user,
  setPermissions: async (id: string, body: { grant: Permission[]; revoke: Permission[] }) =>
    (await api.patch<{ user: AdminUser }>(`/admin/users/${id}/permissions`, body)).data.user,
  setPlan: async (id: string, body: { plan: string | null; expiresAt?: string | null }) =>
    (await api.patch<{ user: AdminUser }>(`/admin/users/${id}/plan`, body)).data.user,
  roles: async () => (await api.get<{ items: Role[]; permissions: Permission[] }>("/admin/roles")).data,
  createRole: async (body: RoleInput) => (await api.post<{ role: Role }>("/admin/roles", body)).data.role,
  updateRole: async (id: string, body: RoleInput) => (await api.patch<{ role: Role }>(`/admin/roles/${id}`, body)).data.role,
  deleteRole: (id: string) => api.delete(`/admin/roles/${id}`),
  plans: async () => (await api.get<{ items: Plan[] }>("/admin/plans")).data.items,
  createPlan: async (body: PlanInput) => (await api.post<{ plan: Plan }>("/admin/plans", body)).data.plan,
  updatePlan: async (id: string, body: PlanInput) => (await api.patch<{ plan: Plan }>(`/admin/plans/${id}`, body)).data.plan,
  deletePlan: (id: string) => api.delete(`/admin/plans/${id}`),
};

export const planService = {
  list: async () => (await api.get<{ items: Plan[] }>("/plans")).data.items,
};
