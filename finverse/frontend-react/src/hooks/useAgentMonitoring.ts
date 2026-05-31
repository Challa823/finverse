import { useEffect, useMemo, useState } from "react";

export type AgentStatus = {
  id: string;
  name: string;
  type: string;
  status: "Running" | "Standby" | "Warning" | "Failed";
  healthScore: number;
  confidenceAvg: number;
  eventsProcessed: number;
  decisionsMade: number;
  activeTasks: number;
  lastExecution: string;
  latencyMs: number;
  memoryUsage: number;
  cpuUsage: number;
  riskHandled: string;
  currentObjective: string;
  connectedAgents: string[];
  recentDecision: string;
  nextAction: string;
};

export type AgentStatusResponse = {
  activeAgents: number;
  runningAgents: number;
  standbyAgents: number;
  totalDecisions: number;
  eventsProcessed: number;
  averageConfidence: number;
  averageHealth: number;
  agentCollaborationLinks: number;
  agents: AgentStatus[];
};

export function useAgentMonitoring(token: string | null) {
  const [data, setData] = useState<AgentStatusResponse | null>(null);
  const [feed, setFeed] = useState<string[]>([]);

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      const res = await fetch("http://localhost:8080/api/agents/status", { headers });
      if (res.ok) setData(await res.json());
    };
    load();
    const ws = new WebSocket("ws://localhost:8080/ws/agents");
    ws.onmessage = (m) => {
      try {
        const payload = JSON.parse(m.data);
        if (payload?.data) setData(payload.data);
        if (payload?.type && payload?.agent?.name) {
          const msg = `${payload.agent.name} :: ${payload.type.replaceAll("_"," ")} :: ${payload.agent.recentDecision}`;
          setFeed((prev) => [msg, ...prev].slice(0, 20));
        }
      } catch {}
    };
    const id = setInterval(load, 10000);
    return () => {
      clearInterval(id);
      ws.close();
    };
  }, [token]);

  const defaults = useMemo(() => ({
    activeAgents: 0, runningAgents: 0, standbyAgents: 0, totalDecisions: 0, eventsProcessed: 0, averageConfidence: 0, averageHealth: 0, agentCollaborationLinks: 0, agents: []
  }), []);

  return { data: data ?? defaults, feed };
}
