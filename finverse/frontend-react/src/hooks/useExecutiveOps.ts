import { useEffect, useState } from "react";

export type ExecData = {
  totalDecisions: number;
  criticalRiskEvents: number;
  fraudEvents: number;
  healthEvents: number;
  activeAgents: number;
  kafkaEventsProcessed: number;
  approvalPending: number;
  autoExecuted: number;
  twinCoverage: number;
  systemHealthScore: number;
  autonomousEfficiencyScore: number;
  liveEvents: { time: string; category: string; message: string; confidence: number; impact: string }[];
  agentMetrics: { agent: string; status: string; health: number; eventsProcessed: number; decisionsMade: number; lastExecution: string; avgConfidence: number; riskExposure: string }[];
  riskInsights: { type: string; severity: string; trend: string; detail: string }[];
  governanceEvents: { id: string; type: string; severity: string; action: string; status: string; auditId: string }[];
  lastUpdated: string;
};

export function useExecutiveOps(token: string | null) {
  const [data, setData] = useState<ExecData | null>(null);

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      const res = await fetch("http://localhost:8080/api/executive/operations", { headers });
      if (res.ok) setData(await res.json());
    };
    load();
    const ws = new WebSocket("ws://localhost:8080/ws/executive");
    ws.onmessage = (m) => {
      try { setData(JSON.parse(m.data)); } catch {}
    };
    const id = setInterval(load, 10000);
    return () => {
      clearInterval(id);
      ws.close();
    };
  }, [token]);

  return data;
}
