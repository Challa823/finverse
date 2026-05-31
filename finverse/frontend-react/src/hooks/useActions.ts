import { useEffect, useMemo, useState } from "react";

export type ActionDecision = {
  id: string;
  eventType: string;
  title: string;
  status: string;
  riskLevel: string;
  confidence: number;
  agent: string;
  action: string;
  reason: string;
  nextStep: string;
  timestamp: string;
  auditId: string;
  requiresApproval: boolean;
};

export function useActions(token: string | null) {
  const [actions, setActions] = useState<ActionDecision[]>([]);

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    const load = async () => {
      const res = await fetch("http://localhost:8080/api/actions", { headers });
      if (res.ok) {
        const data = await res.json();
        setActions(data);
        if (data.length === 0) {
          const defaults = ["FRAUD", "RISK", "LOAN", "INVESTMENT", "HEALTH", "NOTIFY"];
          await Promise.all(defaults.map((e) => fetch(`http://localhost:8080/api/actions/process/${e}`, { method: "POST", headers })));
          const res2 = await fetch("http://localhost:8080/api/actions", { headers });
          if (res2.ok) setActions(await res2.json());
        }
      }
    };
    load();

    const ws = new WebSocket("ws://localhost:8080/ws/actions");
    ws.onmessage = (m) => {
      try {
        const payload = JSON.parse(m.data);
        if (payload?.action) {
          setActions((prev) => [payload.action, ...prev.filter((x) => x.id !== payload.action.id)]);
        }
      } catch {}
    };
    const id = setInterval(load, 12000);
    return () => {
      clearInterval(id);
      ws.close();
    };
  }, [token]);

  const summary = useMemo(() => {
    const total = actions.length;
    const autoExecuted = actions.filter((a) => a.status === "Auto-Executed").length;
    const approvalRequired = actions.filter((a) => a.requiresApproval && a.status !== "Rejected" && a.status !== "Completed").length;
    const criticalRisks = actions.filter((a) => a.riskLevel === "Critical").length;
    return { total, autoExecuted, approvalRequired, criticalRisks };
  }, [actions]);

  const approve = async (id: string) => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const res = await fetch(`http://localhost:8080/api/actions/${id}/approve`, { method: "POST", headers });
    if (res.ok) {
      const updated = await res.json();
      setActions((prev) => [updated, ...prev.filter((x) => x.id !== id)]);
    }
  };

  const reject = async (id: string) => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const res = await fetch(`http://localhost:8080/api/actions/${id}/reject`, { method: "POST", headers });
    if (res.ok) {
      const updated = await res.json();
      setActions((prev) => [updated, ...prev.filter((x) => x.id !== id)]);
    }
  };

  return { actions, summary, approve, reject };
}
