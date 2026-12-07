"use client";

import { useQuery } from "@tanstack/react-query";
import { adminService, planService } from "@/services/adminService";
import { useCan } from "@/hooks/usePermissions";

/** Roles + plans for filters and pickers (all plans for plan managers, otherwise the active ones). */
export function useAdminLookups() {
  const { can } = useCan();
  const meta = useQuery({ queryKey: ["admin", "permissions"], queryFn: adminService.permissions, staleTime: 60_000 });
  const managesPlans = can("plans.manage");
  const plans = useQuery({
    queryKey: managesPlans ? ["admin", "plans"] : ["plans"],
    queryFn: managesPlans ? adminService.plans : planService.list,
    staleTime: 60_000,
  });
  return { roles: meta.data?.roles || [], permissions: meta.data?.permissions || [], plans: plans.data || [], loading: meta.isLoading || plans.isLoading };
}
