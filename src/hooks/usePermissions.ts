"use client";

import { useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { Permission, User } from "@/types";

/** True when the user holds the permission (admins hold all). Mirrors the backend; the API still enforces it. */
export function userCan(user: User | undefined | null, permission: Permission) {
  if (!user) return false;
  if (user.role === "admin") return true;
  return Boolean(user.permissions?.includes(permission));
}

/** const { can } = useCan(); can("users.read") */
export function useCan() {
  const { user, isLoading } = useAuth();
  const can = useCallback((permission: Permission) => userCan(user, permission), [user]);
  return { can, user, isLoading };
}
