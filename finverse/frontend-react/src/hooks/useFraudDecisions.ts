import { useEffect, useMemo, useState } from "react";

export type FraudDecision = {
  id: string;
  transactionId: string;
  timestamp: string;
  merchant: string;
  amount: number;
  currency: string;
  channel: string;
  location: string;
  fraudType: string;
  riskLevel: "Critical" | "High" | "Medium" | "Low";
  fraudScore: number;
  confidence: number;
  agent: string;
  decision: string;
  reason: string;
  actionTaken: string;
  status: string;
  auditId: string;
};

export function useFraudDecisions(token: string | null) {
  const [decisions, setDecisions] = useState<FraudDecision[]>([]);

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      const res = await fetch("http://localhost:8080/api/fraud/decisions", { headers });
      if (res.ok) setDecisions(await res.json());
    };
    load();
    const ws = new WebSocket("ws://localhost:8080/ws/fraud");
    ws.onmessage = (m) => {
      try {
        const payload = JSON.parse(m.data);
        const d = payload?.fraudDecision as FraudDecision;
        if (d?.id) setDecisions((prev) => [d, ...prev.filter((x) => x.id !== d.id)]);
      } catch {}
    };
    const id = setInterval(load, 10000);
    return () => {
      clearInterval(id);
      ws.close();
    };
  }, [token]);

  const summary = useMemo(() => {
    const total = decisions.length;
    const critical = decisions.filter((d) => d.riskLevel === "Critical").length;
    const high = decisions.filter((d) => d.riskLevel === "High" || d.riskLevel === "Critical").length;
    const autoBlocked = decisions.filter((d) => d.status === "Auto-Executed" || d.status === "Blocked").length;
    const review = decisions.filter((d) => d.status === "Review Required").length;
    return { total, critical, high, autoBlocked, review };
  }, [decisions]);

  const simulate = async () => {
    if (!token) return;
    await fetch("http://localhost:8080/api/fraud/simulate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  };

  const approve = async (id: string) => {
    if (!token) return;
    const res = await fetch(`http://localhost:8080/api/fraud/decisions/${id}/approve`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) {
      const updated = await res.json();
      setDecisions((prev) => [updated, ...prev.filter((d) => d.id !== id)]);
    }
  };

  const confirmFraud = async (id: string) => {
    if (!token) return;
    const res = await fetch(`http://localhost:8080/api/fraud/decisions/${id}/confirm-fraud`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) {
      const updated = await res.json();
      setDecisions((prev) => [updated, ...prev.filter((d) => d.id !== id)]);
    }
  };

  return { decisions, summary, simulate, approve, confirmFraud };
}
