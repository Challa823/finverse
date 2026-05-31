import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from "recharts";

type Twin = {
  userId: string;
  userName: string;
  healthScore: number;
  savingsRatio: number;
  incomeStability: number;
  fraudRisk: number;
  emiStress: number;
  investmentReadiness: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  availableBalance: number;
  activeLoans: number;
  investments: number;
  riskLevel: string;
  twinStatus: string;
  lastUpdated: string;
  aiSummary: string;
  recommendedActions: string[];
  agentInsights: { agent: string; insight: string; confidence: number; severity: string }[];
  cashflow: { income: number; expenses: number; savings: number; availableBalance: number };
  distribution: { category: string; amount: number; percentage: number }[];
};

export default function FinancialTwinPage() {
  const { token } = useAuth();
  const [twin, setTwin] = useState<Twin | null>(null);
  const [explain, setExplain] = useState<string>("");
  const userId = "user-salaried-001";
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const load = async () => {
    if (!token) return;
    const res = await fetch(`http://localhost:8080/api/financial-twin/${userId}`, { headers });
    if (res.ok) setTwin(await res.json());
  };
  useEffect(() => { load(); const id = setInterval(load, 12000); return () => clearInterval(id); }, [token]);
  const askTwin = () => {
    const text = twin?.aiSummary ?? "Financial twin analysis currently unavailable.";
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };
  const explainScore = async () => {
    const res = await fetch(`http://localhost:8080/api/financial-twin/${userId}/explain`, { headers });
    if (res.ok) {
      const payload = await res.json();
      setExplain(payload.explanation);
    }
  };
  const generatePlan = async () => {
    const res = await fetch(`http://localhost:8080/api/financial-twin/${userId}/action-plan`, { method: "POST", headers });
    if (res.ok) {
      const payload = await res.json();
      alert(JSON.stringify(payload, null, 2));
    }
  };
  const refresh = async () => {
    const res = await fetch(`http://localhost:8080/api/financial-twin/${userId}/refresh`, { method: "POST", headers });
    if (res.ok) setTwin(await res.json());
  };
  const riskColor = twin?.riskLevel === "Excellent" ? "#22c55e" : twin?.riskLevel === "Good" ? "#4ade80" : twin?.riskLevel === "Medium" ? "#facc15" : "#ef4444";
  const healthStroke = twin && twin.healthScore >= 80 ? "#22c55e" : twin && twin.healthScore >= 65 ? "#22d3ee" : "#f59e0b";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ color: "#67e8f9", margin: 0 }}>Financial Digital Twin Intelligence</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button onClick={explainScore} style={btn("#0ea5e9")}>Explain My Score</button>
        <button onClick={generatePlan} style={btn("#6366f1")}>Generate Action Plan</button>
        <button onClick={refresh} style={btn("#14b8a6")}>Refresh Twin</button>
        <button onClick={askTwin} style={btn("#22c55e")}>Ask Financial Twin</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr 1fr", gap: 12 }}>
        <div style={card()}>
          <div style={{ color: "#94a3b8", marginBottom: 6 }}>Health Score</div>
          <div style={{ width: 170, height: 170, margin: "0 auto", position: "relative" }}>
            <svg width="170" height="170">
              <circle cx="85" cy="85" r="66" stroke="#1e293b" strokeWidth="13" fill="none" />
              <circle cx="85" cy="85" r="66" stroke={healthStroke} strokeWidth="13" fill="none" strokeDasharray={`${(2 * Math.PI * 66 * (twin?.healthScore ?? 0)) / 100} ${2 * Math.PI * 66}`} transform="rotate(-90 85 85)" style={{ transition: "stroke-dasharray 350ms ease" }} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#e2e8f0", fontSize: 28, fontWeight: 700 }}>{Math.round(twin?.healthScore ?? 0)}</div>
          </div>
          <div style={{ marginTop: 6, textAlign: "center" }}><span style={{ border: `1px solid ${riskColor}`, color: riskColor, borderRadius: 999, fontSize: 12, padding: "4px 10px" }}>{twin?.riskLevel ?? "Medium"} Risk</span></div>
        </div>
        <div style={card()}>
          <div style={{ color: "#67e8f9", fontWeight: 700 }}>{twin?.userName ?? "Chandra"}</div>
          <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 8 }}>Twin Status: <b style={{ color: "#a7f3d0" }}>{twin?.twinStatus ?? "Active"}</b></div>
          <Metric label="Monthly Income" value={twin?.monthlyIncome} />
          <Metric label="Monthly Expenses" value={twin?.monthlyExpenses} />
          <Metric label="Available Balance" value={twin?.availableBalance} />
          <Metric label="Active Loans" value={twin?.activeLoans} plain />
          <Metric label="Investments" value={twin?.investments} />
          <div style={{ color: "#64748b", fontSize: 12, marginTop: 6 }}>Last Updated: {twin?.lastUpdated ? new Date(twin.lastUpdated).toLocaleString() : "-"}</div>
        </div>
        <div style={card()}>
          <Progress label="Savings Ratio" value={twin?.savingsRatio ?? 0} color="#22d3ee" />
          <Progress label="Income Stability" value={twin?.incomeStability ?? 0} color="#60a5fa" />
          <Progress label="Fraud Risk" value={twin?.fraudRisk ?? 0} color="#fb7185" />
          <Progress label="EMI Stress" value={twin?.emiStress ?? 0} color="#f59e0b" />
          <Progress label="Investment Readiness" value={twin?.investmentReadiness ?? 0} color="#4ade80" />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={card()}>
          <div style={{ color: "#67e8f9", marginBottom: 8 }}>Monthly Cashflow</div>
          <Metric label="Income" value={twin?.cashflow?.income} />
          <Metric label="Expenses" value={twin?.cashflow?.expenses} />
          <Metric label="Savings" value={twin?.cashflow?.savings} />
          <Metric label="Available Balance" value={twin?.cashflow?.availableBalance} />
        </div>
        <div style={card()}>
          <div style={{ color: "#67e8f9", marginBottom: 8 }}>Financial Distribution</div>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={twin?.distribution ?? []} dataKey="amount" nameKey="category" outerRadius={80} label={(d) => `${d.category} ${d.percentage}%`}>
                  {(twin?.distribution ?? []).map((_, i) => <Cell key={i} fill={["#22d3ee", "#818cf8", "#4ade80", "#f59e0b", "#fb7185"][i % 5]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={card()}>
          <div style={{ color: "#67e8f9", marginBottom: 8 }}>AI Summary</div>
          <div style={{ color: "#cbd5e1" }}>{twin?.aiSummary ?? "-"}</div>
          {explain && <div style={{ color: "#a7f3d0", marginTop: 8 }}>{explain}</div>}
        </div>
        <div style={card()}>
          <div style={{ color: "#67e8f9", marginBottom: 8 }}>AI Recommended Actions</div>
          {(twin?.recommendedActions ?? []).map((a, i) => <div key={i} style={{ color: "#cbd5e1", marginBottom: 4 }}>{i + 1}. {a}</div>)}
        </div>
      </div>
      <div style={card()}>
        <div style={{ color: "#67e8f9", marginBottom: 8 }}>Agent Insights</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 8 }}>
          {(twin?.agentInsights ?? []).map((x) => (
            <div key={x.agent} style={{ border: "1px solid #1e293b", borderRadius: 10, padding: 8, background: "rgba(2,6,23,0.55)" }}>
              <div style={{ color: "#e2e8f0", fontWeight: 700 }}>{x.agent}</div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>{x.insight}</div>
              <div style={{ color: "#93c5fd", fontSize: 12, marginTop: 6 }}>Confidence: {x.confidence}%</div>
              <div style={{ color: x.severity === "High" ? "#f87171" : x.severity === "Medium" ? "#facc15" : "#4ade80", fontSize: 12 }}>{x.severity}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function card(): React.CSSProperties {
  return { border: "1px solid #1e293b", borderRadius: 14, background: "linear-gradient(145deg,#020617,#0b1220)", padding: 12, animation: "fadeInUp 280ms ease" };
}
function btn(color: string): React.CSSProperties {
  return { background: color, color: "white", border: "none", borderRadius: 8, padding: "7px 10px", fontWeight: 600, cursor: "pointer" };
}
function Metric({ label, value, plain }: { label: string; value: any; plain?: boolean }) {
  const v = value == null ? "--" : plain ? value : `INR ${Number(value).toLocaleString()}`;
  return <div style={{ display: "flex", justifyContent: "space-between", color: "#cbd5e1", marginBottom: 4 }}><span>{label}</span><b>{v}</b></div>;
}
function Progress({ label, value, color }: { label: string; value: number; color: string }) {
  return <div style={{ marginBottom: 8 }}><div style={{ display: "flex", justifyContent: "space-between", color: "#cbd5e1", fontSize: 12 }}><span>{label}</span><span>{Math.round(value)}%</span></div><div style={{ width: "100%", height: 8, borderRadius: 999, border: "1px solid #1e293b", background: "#0f172a", overflow: "hidden" }}><div style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: "100%", background: color }} /></div></div>;
}
