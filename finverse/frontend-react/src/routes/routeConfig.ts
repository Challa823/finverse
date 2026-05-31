import type { AppRole } from "../auth/roleAccess";

export type AppRouteItem = {
  key: string;
  label: string;
  path: string;
  allowedRoles: AppRole[];
};

const retail: AppRole[] = ["RETAIL_CUSTOMER", "SYSTEM_ADMIN"];
const business: AppRole[] = ["BUSINESS_USER", "SYSTEM_ADMIN"];
const risk: AppRole[] = ["RISK_OFFICER", "SYSTEM_ADMIN"];
const compliance: AppRole[] = ["COMPLIANCE_OFFICER", "SYSTEM_ADMIN"];
const retailBusiness: AppRole[] = ["RETAIL_CUSTOMER", "BUSINESS_USER", "SYSTEM_ADMIN"];
const allOps: AppRole[] = ["BUSINESS_USER", "RISK_OFFICER", "COMPLIANCE_OFFICER", "SYSTEM_ADMIN"];

export const routes: AppRouteItem[] = [
  { key: "dashboard", label: "📊 Dashboard", path: "/dashboard", allowedRoles: ["RETAIL_CUSTOMER", "BUSINESS_USER", "RISK_OFFICER", "SYSTEM_ADMIN"] },
  { key: "financial-twin", label: "🧠 Financial Twin", path: "/financial-twin", allowedRoles: retailBusiness },
  { key: "fraud-intelligence", label: "🛡️ Fraud Intelligence", path: "/fraud-intelligence", allowedRoles: ["RETAIL_CUSTOMER", "BUSINESS_USER", "RISK_OFFICER", "COMPLIANCE_OFFICER", "SYSTEM_ADMIN"] },
  { key: "agent-monitoring", label: "🤖 Agent Monitoring", path: "/agent-monitoring", allowedRoles: allOps },
  { key: "voice-assistant", label: "🎙️ Voice Assistant", path: "/voice-assistant", allowedRoles: retailBusiness },
  { key: "executive-operations", label: "🏢 Executive Operations", path: "/executive-operations", allowedRoles: ["RISK_OFFICER", "COMPLIANCE_OFFICER", "SYSTEM_ADMIN"] },
  { key: "decision-timeline", label: "📜 Decision Timeline", path: "/decision-timeline", allowedRoles: ["RETAIL_CUSTOMER", "BUSINESS_USER", "RISK_OFFICER", "COMPLIANCE_OFFICER", "SYSTEM_ADMIN"] },
  { key: "autonomous-actions", label: "⚡ Autonomous Actions", path: "/autonomous-actions", allowedRoles: ["RETAIL_CUSTOMER", "BUSINESS_USER", "RISK_OFFICER", "COMPLIANCE_OFFICER", "SYSTEM_ADMIN"] },
  { key: "platform-settings", label: "⚙️ Platform Settings", path: "/platform-settings", allowedRoles: ["SYSTEM_ADMIN"] },
  { key: "infrastructure-health", label: "📡 Infrastructure Health", path: "/infrastructure-health", allowedRoles: ["SYSTEM_ADMIN"] },
  { key: "observability", label: "📈 Observability", path: "/observability", allowedRoles: ["SYSTEM_ADMIN"] },
];
