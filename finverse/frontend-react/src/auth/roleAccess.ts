export type AppRole =
  | "RETAIL_CUSTOMER"
  | "BUSINESS_USER"
  | "RISK_OFFICER"
  | "COMPLIANCE_OFFICER"
  | "SYSTEM_ADMIN"
  | "ANALYST"
  | "EXECUTIVE"
  | "OPS";

export const roleAliases: Record<string, AppRole> = {
  ANALYST: "BUSINESS_USER",
  EXECUTIVE: "BUSINESS_USER",
  OPS: "SYSTEM_ADMIN",
};

export function normalizeRole(role?: string): AppRole {
  const key = (role ?? "BUSINESS_USER").toUpperCase();
  return roleAliases[key] ?? (key as AppRole);
}

export const defaultRouteByRole: Record<string, string> = {
  RETAIL_CUSTOMER: "/financial-twin",
  BUSINESS_USER: "/dashboard",
  RISK_OFFICER: "/fraud-intelligence",
  COMPLIANCE_OFFICER: "/decision-timeline",
  SYSTEM_ADMIN: "/executive-operations",
};

export function getDefaultRoute(role?: string): string {
  const normalized = normalizeRole(role);
  return defaultRouteByRole[normalized] ?? "/dashboard";
}
