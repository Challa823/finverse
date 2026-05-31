import React from "react";
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { ProtectedRoute } from "../auth/ProtectedRoute";
import { RoleRoute } from "../auth/RoleRoute";
import { getDefaultRoute } from "../auth/roleAccess";
import { useAuth } from "../auth/AuthContext";
import { routes } from "./routeConfig";

const LoginPage = lazy(() => import("../pages/LoginPage"));
const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const FinancialTwinPage = lazy(() => import("../pages/FinancialTwinPage"));
const FraudIntelligencePage = lazy(() => import("../pages/FraudIntelligencePage"));
const AgentMonitoringPage = lazy(() => import("../pages/AgentMonitoringPage"));
const VoiceAssistantPage = lazy(() => import("../pages/VoiceAssistantPage"));
const ExecutiveOperationsPage = lazy(() => import("../pages/ExecutiveOperationsPage"));
const DecisionTimelinePage = lazy(() => import("../pages/DecisionTimelinePage"));
const AutonomousActionsPage = lazy(() => import("../pages/AutonomousActionsPage"));
const PlatformSettingsPage = lazy(() => import("../pages/PlatformSettingsPage"));
const InfrastructureHealthPage = lazy(() => import("../pages/InfrastructureHealthPage"));
const ObservabilityPage = lazy(() => import("../pages/ObservabilityPage"));

export function AppRoutes() {
  const { user } = useAuth();
  const home = getDefaultRoute(user?.role);
  const allow = (key: string) => routes.find((r) => r.key === key)?.allowedRoles ?? [];

  return (
    <Suspense fallback={<div style={{ color: "#7dd3fc", padding: 24 }}>Loading FINVERSE module...</div>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to={home} replace />} />
          <Route path="dashboard" element={<RoleRoute allow={allow("dashboard")}><DashboardPage /></RoleRoute>} />
          <Route path="financial-twin" element={<RoleRoute allow={allow("financial-twin")}><FinancialTwinPage /></RoleRoute>} />
          <Route path="fraud-intelligence" element={<RoleRoute allow={allow("fraud-intelligence")}><FraudIntelligencePage /></RoleRoute>} />
          <Route path="agent-monitoring" element={<RoleRoute allow={allow("agent-monitoring")}><AgentMonitoringPage /></RoleRoute>} />
          <Route path="voice-assistant" element={<RoleRoute allow={allow("voice-assistant")}><VoiceAssistantPage /></RoleRoute>} />
          <Route path="executive-operations" element={<RoleRoute allow={allow("executive-operations")}><ExecutiveOperationsPage /></RoleRoute>} />
          <Route path="decision-timeline" element={<RoleRoute allow={allow("decision-timeline")}><DecisionTimelinePage /></RoleRoute>} />
          <Route path="autonomous-actions" element={<RoleRoute allow={allow("autonomous-actions")}><AutonomousActionsPage /></RoleRoute>} />
          <Route path="platform-settings" element={<RoleRoute allow={allow("platform-settings")}><PlatformSettingsPage /></RoleRoute>} />
          <Route path="infrastructure-health" element={<RoleRoute allow={allow("infrastructure-health")}><InfrastructureHealthPage /></RoleRoute>} />
          <Route path="observability" element={<RoleRoute allow={allow("observability")}><ObservabilityPage /></RoleRoute>} />
          <Route path="*" element={<Navigate to={home} replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

