"use client";

import { useTranslations } from "next-intl";
import { errorCode, notify } from "@/lib/toast";

const KNOWN = ["LAST_ADMIN", "CANNOT_GRANT", "SELF_LOCKOUT", "UNKNOWN_ROLE", "UNKNOWN_PLAN", "FORBIDDEN", "SLUG_TAKEN", "PLAN_IN_USE", "ROLE_IN_USE", "SYSTEM_ROLE", "DEFAULT_PLAN_REQUIRED", "ADMIN_ROLE_LOCKED", "VALIDATION"];

/** Toasts a translated message for admin API error codes. */
export function useAdminError() {
  const t = useTranslations("admin.errors");
  return (error: unknown) => {
    const code = errorCode(error);
    notify.error(KNOWN.includes(code) ? t(code as "LAST_ADMIN") : t("generic"));
  };
}
