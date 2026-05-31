import React, { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useFraudDecisions } from "../hooks/useFraudDecisions";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function FraudIntelligencePage() {
  const { token } = useAuth();
  const { decisions, summary, simulate, approve, confirmFraud } = useFraudDecisions(token);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    return decisions.filter((d) => {
      const filterOk =
        filter === "ALL" ||
        (filter === "CRITICAL" && d.riskLevel === "Critical") ||
        (filter === "HIGH" && (d.riskLevel === "High" || d.riskLevel === "Critical")) ||
        (filter === "AUTO_BLOCKED" && (d.status === "Auto-Executed" || d.status === "Blocked")) ||
        (filter === "REVIEW_REQUIRED" && d.status === "Review Required");
      const q = search.trim().toLowerCase();
      const searchOk = !q || d.transactionId.toLowerCase().includes(q) || d.merchant.toLowerCase().includes(q) || d.fraudType.toLowerCase().includes(q) || d.auditId.toLowerCase().includes(q);
      return filterOk && searchOk;
    });
  }, [decisions, filter, search]);
  const trendData = useMemo(() => {
    const buckets: Record<string, number> = {};
    decisions.slice(0, 12).forEach((d) => {
      const key = new Date(d.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      buckets[key] = (buckets[key] ?? 0) + 1;
    });
    return Object.entries(buckets).map(([time, count]) => ({ time, count }));
  }, [decisions]);

  const riskColor = (r: string) => r === "Critical" ? "#ef4444" : r === "High" ? "#f97316" : r === "Medium" ? "#facc15" : "#4ade80";
  const statusColor = (s: string) => s === "Auto-Executed" ? "#22c55e" : s === "Blocked" ? "#ef4444" : s === "Review Required" ? "#f59e0b" : "#60a5fa";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ color: "#67e8f9" }}>Fraud Intelligence</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
        <Summary title="Live Fraud Decisions" value={summary.total} />
        <Summary title="Critical Risks" value={summary.critical} />
        <Summary title="High-Risk Transactions" value={summary.high} />
        <Summary title="Auto-Blocked" value={summary.autoBlocked} />
        <Summary title="Review Required" value={summary.review} />
      </div>
      <div style={{ border: "1px solid #1e293b", borderRadius: 12, background: "rgba(2,6,23,0.7)", padding: 12 }}>
        <div style={{ color: "#93c5fd", marginBottom: 8 }}>Fraud decisions over time</div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData}>
              <CartesianGrid stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="count" fill="#f43f5e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["ALL", "CRITICAL", "HIGH", "AUTO_BLOCKED", "REVIEW_REQUIRED"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{ border: "1px solid #334155", borderRadius: 999, padding: "6px 12px", background: filter === f ? "#0f172a" : "#020617", color: filter === f ? "#67e8f9" : "#cbd5e1", cursor: "pointer" }}>{f}</button>
        ))}
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction/merchant/type/audit" style={{ marginLeft: "auto", background: "#020617", color: "#cbd5e1", border: "1px solid #334155", borderRadius: 8, padding: "6px 10px", minWidth: 280 }} />
        <button onClick={simulate} style={{ background: "#0ea5e9", border: "none", color: "white", borderRadius: 8, padding: "7px 10px", cursor: "pointer" }}>Simulate Fraud Event</button>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {filtered.map((d) => (
          <div key={d.id} style={{ animation: "fadeInUp 280ms ease", border: "1px solid #1e293b", borderRadius: 14, background: "linear-gradient(145deg,#020617,#0b1220)", padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ color: "#e2e8f0", fontWeight: 700 }}>{d.decision}</div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>{new Date(d.timestamp).toLocaleString()}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              <Badge text={d.riskLevel} color={riskColor(d.riskLevel)} />
              <Badge text={d.status} color={statusColor(d.status)} />
              <Badge text={d.agent} color="#38bdf8" />
              <Badge text={`Fraud Score: ${d.fraudScore}`} color="#fb7185" />
            </div>
            <div style={{ color: "#cbd5e1" }}><b>Transaction:</b> {d.transactionId} | {d.merchant} | {d.currency} {d.amount} | {d.channel} | {d.location}</div>
            <div style={{ color: "#cbd5e1" }}><b>Fraud Type:</b> {d.fraudType}</div>
            <div style={{ color: "#94a3b8" }}><b>Reason:</b> {d.reason}</div>
            <div style={{ color: "#a7f3d0" }}><b>Action Taken:</b> {d.actionTaken}</div>
            <div style={{ margin: "8px 0" }}>
              <div style={{ color: "#93c5fd", fontSize: 12 }}>Confidence: {d.confidence}%</div>
              <div style={{ width: "100%", height: 8, borderRadius: 999, background: "#0f172a", border: "1px solid #1e293b", overflow: "hidden" }}>
                <div style={{ width: `${d.confidence}%`, height: "100%", background: "linear-gradient(90deg,#22d3ee,#4ade80)" }} />
              </div>
            </div>
            <div style={{ color: "#64748b", fontSize: 12, marginBottom: 8 }}>Audit ID: {d.auditId}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={async () => { const r = await fetch(`http://localhost:8080/api/fraud/audit/${d.auditId}`); if (r.ok) alert(JSON.stringify(await r.json(), null, 2)); }} style={btn("#334155")}>View Audit</button>
              <button onClick={() => approve(d.id)} style={btn("#16a34a")}>Approve Transaction</button>
              <button onClick={() => confirmFraud(d.id)} style={btn("#dc2626")}>Confirm Fraud</button>
              <button onClick={() => window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${d.decision}. ${d.reason}. Action: ${d.actionTaken}`))} style={btn("#0ea5e9")}>Explain Decision</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Summary({ title, value }: { title: string; value: number }) {
  return <div style={{ border: "1px solid #0f766e", borderRadius: 12, background: "rgba(2,6,23,0.75)", padding: 10 }}><div style={{ color: "#67e8f9", fontSize: 12 }}>{title}</div><div style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 700 }}>{value}</div></div>;
}
function Badge({ text, color }: { text: string; color: string }) {
  return <span style={{ border: `1px solid ${color}`, color, borderRadius: 999, fontSize: 12, padding: "3px 8px", background: "rgba(15,23,42,0.65)" }}>{text}</span>;
}
function btn(color: string): React.CSSProperties {
  return { border: "none", borderRadius: 8, padding: "7px 10px", background: color, color: "white", fontWeight: 600, cursor: "pointer" };
}
