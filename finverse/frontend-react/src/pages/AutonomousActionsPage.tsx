import React, { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { ActionDecision, useActions } from "../hooks/useActions";

export default function AutonomousActionsPage() {
  const { token } = useAuth();
  const { actions, summary, approve, reject } = useActions(token);
  const [filter, setFilter] = useState("ALL");
  const filtered = useMemo(() => {
    if (filter === "ALL") return actions;
    return actions.filter((a) => a.eventType === filter);
  }, [actions, filter]);

  const speak = (a: ActionDecision) => {
    const text = `${a.title}. ${a.reason}. Next step: ${a.nextStep}. Confidence ${a.confidence} percent.`;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };

  const riskColor = (r: string) => r === "Critical" ? "#ef4444" : r === "High" ? "#f97316" : r === "Medium" ? "#facc15" : "#4ade80";
  const statusColor = (s: string) => s === "Approval Required" ? "#f59e0b" : s === "Auto-Executed" ? "#22c55e" : s === "Completed" ? "#60a5fa" : "#a78bfa";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ color: "#67e8f9", margin: 0 }}>Autonomous Actions Center</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10 }}>
        <Summary title="Total Actions" value={summary.total} />
        <Summary title="Auto Executed" value={summary.autoExecuted} />
        <Summary title="Approval Required" value={summary.approvalRequired} />
        <Summary title="Critical Risks" value={summary.criticalRisks} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {["ALL", "FRAUD", "RISK", "LOAN", "INVESTMENT", "HEALTH", "NOTIFY"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{ border: "1px solid #334155", background: filter === f ? "#0f172a" : "#020617", color: filter === f ? "#67e8f9" : "#cbd5e1", borderRadius: 999, padding: "6px 12px", cursor: "pointer" }}>{f}</button>
        ))}
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {filtered.map((a) => (
          <div key={a.id} style={{ border: "1px solid #1e293b", borderRadius: 14, background: "linear-gradient(145deg,#020617,#0b1220)", padding: 14, boxShadow: "0 0 0 1px rgba(34,211,238,0.06), 0 8px 24px rgba(2,6,23,0.65)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ color: "#e2e8f0", fontWeight: 700 }}>{a.title}</div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>{new Date(a.timestamp).toLocaleString()}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              <Badge text={a.status} color={statusColor(a.status)} />
              <Badge text={`Risk: ${a.riskLevel}`} color={riskColor(a.riskLevel)} />
              <Badge text={`Agent: ${a.agent}`} color="#38bdf8" />
            </div>
            <div style={{ color: "#cbd5e1", marginBottom: 4 }}><b>Action:</b> {a.action}</div>
            <div style={{ color: "#94a3b8", marginBottom: 4 }}><b>Reason:</b> {a.reason}</div>
            <div style={{ color: "#a7f3d0", marginBottom: 8 }}><b>Next Step:</b> {a.nextStep}</div>
            <div style={{ marginBottom: 10 }}>
              <div style={{ color: "#93c5fd", fontSize: 12, marginBottom: 4 }}>Confidence: {a.confidence}%</div>
              <div style={{ width: "100%", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 999, height: 9, overflow: "hidden" }}>
                <div style={{ width: `${a.confidence}%`, height: "100%", background: "linear-gradient(90deg,#22d3ee,#4ade80)", transition: "width 300ms ease" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {a.requiresApproval && a.status !== "Completed" && a.status !== "Rejected" && (
                <>
                  <button onClick={() => approve(a.id)} style={btn("#16a34a")}>Approve</button>
                  <button onClick={() => reject(a.id)} style={btn("#dc2626")}>Reject</button>
                </>
              )}
              <button style={btn("#334155")}>View Audit ({a.auditId})</button>
              <button onClick={() => speak(a)} style={btn("#0ea5e9")}>Explain this action</button>
            </div>
          </div>
        ))}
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
