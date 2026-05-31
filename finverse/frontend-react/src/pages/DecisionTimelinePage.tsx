import React, { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { TimelineEvent, useDecisionTimeline } from "../hooks/useDecisionTimeline";

export default function DecisionTimelinePage() {
  const { token } = useAuth();
  const { events, summary, simulate } = useDecisionTimeline(token);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    return events.filter((e) => {
      const filterOk = filter === "ALL" || e.eventType === filter;
      const q = search.trim().toLowerCase();
      const searchOk = !q || e.agent.toLowerCase().includes(q) || e.eventType.toLowerCase().includes(q) || e.auditId.toLowerCase().includes(q);
      return filterOk && searchOk;
    });
  }, [events, filter, search]);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ color: "#67e8f9", margin: 0 }}>AI Decision Provenance Timeline</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
        <Summary title="Total Decisions" value={summary.total} />
        <Summary title="Auto Executed" value={summary.autoExecuted} />
        <Summary title="Approval Required" value={summary.approvalRequired} />
        <Summary title="Critical Risks" value={summary.critical} />
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["ALL", "FRAUD", "RISK", "LOAN", "INVESTMENT", "HEALTH", "NOTIFY"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{ border: "1px solid #334155", borderRadius: 999, padding: "6px 12px", background: filter === f ? "#0f172a" : "#020617", color: filter === f ? "#67e8f9" : "#cbd5e1", cursor: "pointer" }}>{f}</button>
        ))}
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by agent/event/audit id" style={{ marginLeft: "auto", background: "#020617", color: "#cbd5e1", border: "1px solid #334155", borderRadius: 8, padding: "6px 10px", minWidth: 250 }} />
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["FRAUD", "RISK", "LOAN", "INVESTMENT", "HEALTH", "NOTIFY"].map((e) => (
          <button key={e} onClick={() => simulate(e)} style={{ background: "#0ea5e9", color: "#fff", border: "none", borderRadius: 8, padding: "7px 10px", cursor: "pointer" }}>Simulate {e}</button>
        ))}
      </div>
      <div style={{ position: "relative", paddingLeft: 18, borderLeft: "2px solid #164e63", display: "grid", gap: 10 }}>
        {filtered.map((e) => <EventCard key={e.id} e={e} />)}
      </div>
    </div>
  );
}

function EventCard({ e }: { e: TimelineEvent }) {
  const icon = e.eventType === "FRAUD" ? "🛡" : e.eventType === "RISK" ? "⚠" : e.eventType === "LOAN" ? "🏦" : e.eventType === "INVESTMENT" ? "📈" : e.eventType === "HEALTH" ? "💓" : "🔔";
  const riskColor = e.riskLevel === "Critical" ? "#ef4444" : e.riskLevel === "High" ? "#f97316" : e.riskLevel === "Medium" ? "#facc15" : "#4ade80";
  const statusColor = e.status === "Auto-Executed" ? "#22c55e" : e.status === "Approval Required" ? "#f59e0b" : e.status === "Completed" ? "#60a5fa" : "#a78bfa";
  const explain = () => window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${e.title}. ${e.reason}. Impact: ${e.impact}. Confidence ${e.confidence} percent.`));
  const viewAudit = async () => {
    const res = await fetch(`http://localhost:8080/api/audit/${e.auditId}`);
    if (res.ok) {
      const payload = await res.json();
      alert(JSON.stringify(payload, null, 2));
    }
  };
  return (
    <div style={{ marginLeft: -11, position: "relative", animation: "fadeInUp 280ms ease", border: "1px solid #1e293b", borderRadius: 12, background: "linear-gradient(145deg,#020617,#0b1220)", padding: 12 }}>
      <div style={{ position: "absolute", left: -15, top: 14, width: 12, height: 12, borderRadius: 999, background: "#22d3ee", boxShadow: "0 0 12px #22d3ee" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ color: "#e2e8f0", fontWeight: 700 }}>{icon} {e.title}</div>
        <div style={{ color: "#94a3b8", fontSize: 12 }}>{new Date(e.timestamp).toLocaleTimeString()}</div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <Badge text={`Agent: ${e.agent}`} color="#38bdf8" />
        <Badge text={e.riskLevel} color={riskColor} />
        <Badge text={e.status} color={statusColor} />
      </div>
      <div style={{ color: "#cbd5e1" }}><b>Decision:</b> {e.decision}</div>
      <div style={{ color: "#94a3b8" }}><b>Reason:</b> {e.reason}</div>
      <div style={{ color: "#a7f3d0" }}><b>Impact:</b> {e.impact}</div>
      <div style={{ color: "#93c5fd", marginTop: 6, fontSize: 12 }}>Confidence: {e.confidence}%</div>
      <div style={{ width: "100%", height: 8, borderRadius: 999, border: "1px solid #1e293b", background: "#0f172a", overflow: "hidden", marginBottom: 6 }}>
        <div style={{ width: `${e.confidence}%`, height: "100%", background: "linear-gradient(90deg,#22d3ee,#4ade80)" }} />
      </div>
      <div style={{ color: "#64748b", fontSize: 12, marginBottom: 8 }}>Audit ID: {e.auditId}</div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={viewAudit} style={btn("#334155")}>View Audit Trail</button>
        <button onClick={explain} style={btn("#0ea5e9")}>Explain Decision</button>
      </div>
    </div>
  );
}
function Summary({ title, value }: { title: string; value: number }) {
  return <div style={{ border: "1px solid #0f766e", borderRadius: 12, background: "rgba(2,6,23,0.75)", padding: 10 }}><div style={{ color: "#67e8f9", fontSize: 12 }}>{title}</div><div style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700 }}>{value}</div></div>;
}
function Badge({ text, color }: { text: string; color: string }) {
  return <span style={{ border: `1px solid ${color}`, color, borderRadius: 999, fontSize: 12, padding: "3px 8px", background: "rgba(15,23,42,0.65)" }}>{text}</span>;
}
function btn(color: string): React.CSSProperties {
  return { border: "none", borderRadius: 8, padding: "7px 10px", background: color, color: "white", fontWeight: 600, cursor: "pointer" };
}
