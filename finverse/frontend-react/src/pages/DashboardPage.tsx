import React from "react";
import { useTelemetry } from "../hooks/useTelemetry";
import { MetricCard } from "../components/MetricCard";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "../auth/AuthContext";
import { useGatewayData } from "../hooks/useGatewayData";

export default function DashboardPage() {
  const telemetry = useTelemetry();
  const latest = telemetry[telemetry.length - 1];
  const { token } = useAuth();
  const { metrics, twinSummary } = useGatewayData(token);
  const data = telemetry.length > 0 ? telemetry : [];

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ color: "#67e8f9", margin: 0 }}>Executive Mission Dashboard</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12 }}>
        <MetricCard title="Health" value={twinSummary?.financialHealthScore ?? latest?.healthScore ?? "--"} tone="#22d3ee" />
        <MetricCard title="Risk" value={twinSummary?.fraudRiskScore ?? latest?.riskScore ?? "--"} tone="#fb7185" />
        <MetricCard title="Fraud Alerts" value={latest?.fraudAlerts ?? "--"} tone="#f97316" />
        <MetricCard title="Investment Readiness" value={twinSummary?.investmentReadiness ?? metrics?.investment ?? "--"} tone="#4ade80" />
      </div>
      <div style={{ border: "1px solid #0f766e", borderRadius: 12, background: "rgba(2,6,23,0.65)", padding: 12 }}>
        <div style={{ color: "#5eead4", marginBottom: 8, fontWeight: 600 }}>Risk vs Health Trend</div>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#93c5fd" />
              <YAxis stroke="#93c5fd" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="riskScore" stroke="#fb7185" strokeWidth={2} />
              <Line type="monotone" dataKey="healthScore" stroke="#22d3ee" strokeWidth={2} />
              <Line type="monotone" dataKey="activeAgents" stroke="#4ade80" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
