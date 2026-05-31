import { useEffect, useMemo, useState } from "react";

export type TimelineEvent = {
  id: string;
  eventType: string;
  title: string;
  agent: string;
  decision: string;
  reason: string;
  impact: string;
  riskLevel: "Critical" | "High" | "Medium" | "Low";
  confidence: number;
  status: string;
  auditId: string;
  timestamp: string;
};

export function useDecisionTimeline(token: string | null) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      const res = await fetch("http://localhost:8080/api/decision-timeline", { headers });
      if (res.ok) setEvents(await res.json());
    };
    load();
    const ws = new WebSocket("ws://localhost:8080/ws/decision-timeline");
    ws.onmessage = (m) => {
      try {
        const payload = JSON.parse(m.data);
        const e = payload?.event as TimelineEvent;
        if (e?.id) setEvents((prev) => [e, ...prev.filter((p) => p.id !== e.id)]);
      } catch {}
    };
    const id = setInterval(load, 12000);
    return () => {
      clearInterval(id);
      ws.close();
    };
  }, [token]);

  const summary = useMemo(() => {
    const total = events.length;
    const autoExecuted = events.filter((e) => e.status === "Auto-Executed").length;
    const approvalRequired = events.filter((e) => e.status === "Approval Required").length;
    const critical = events.filter((e) => e.riskLevel === "Critical").length;
    return { total, autoExecuted, approvalRequired, critical };
  }, [events]);

  const simulate = async (eventType: string) => {
    if (!token) return;
    await fetch(`http://localhost:8080/api/decision-timeline/simulate?eventType=${eventType}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
  };

  return { events, summary, simulate };
}
