import React, { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useExecutiveOps } from "../hooks/useExecutiveOps";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";

export default function ExecutiveOperationsPage() {
  const { token } = useAuth();
  const data = useExecutiveOps(token);
  const [filter, setFilter] = useState("ALL");

  const filteredEvents = useMemo(() => {
    if (!data) return [];
    return data.liveEvents.filter((e) => filter === "ALL" || e.category === filter);
  }, [data, filter]);

  const trend = useMemo(() => filteredEvents.map((e, i) => ({ idx: i + 1, confidence: e.confidence, volume: 60 + i * 6 })), [filteredEvents]);
  const twinDist = useMemo(() => [
    { name: "Good", value: data?.twinCoverage ?? 0 },
    { name: "Gap", value: 100 - (data?.twinCoverage ?? 0) }
  ], [data]);

  const explain = () => {
    const msg = `System health score is ${data?.systemHealthScore ?? 0} percent with ${data?.criticalRiskEvents ?? 0} critical risks. Approval pending actions are ${data?.approvalPending ?? 0}.`;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(msg));
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ color: "#67e8f9", margin: 0 }}>Executive AI Operations Command Center</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["ALL","FRAUD","RISK","HEALTH","INVESTMENT"].map((f)=> <button key={f} onClick={()=>setFilter(f)} style={{ border: "1px solid #334155", borderRadius: 999, padding: "6px 12px", background: filter===f?"#0f172a":"#020617", color: filter===f?"#67e8f9":"#cbd5e1", cursor:"pointer" }}>{f}</button>)}
        <button onClick={explain} style={{ marginLeft: "auto", border: "none", borderRadius: 8, padding: "7px 10px", background: "#0ea5e9", color: "white", cursor: "pointer" }}>Explain current operational risks</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
        <M t="Total Autonomous Decisions" v={data?.totalDecisions ?? 0} />
        <M t="Critical Risk Events" v={data?.criticalRiskEvents ?? 0} />
        <M t="Fraud Events" v={data?.fraudEvents ?? 0} />
        <M t="Financial Health Events" v={data?.healthEvents ?? 0} />
        <M t="Active AI Agents" v={data?.activeAgents ?? 0} />
        <M t="Real-Time Kafka Events" v={data?.kafkaEventsProcessed ?? 0} />
        <M t="Approval Pending Actions" v={data?.approvalPending ?? 0} />
        <M t="Auto-Executed Decisions" v={data?.autoExecuted ?? 0} />
        <M t="Financial Twin Coverage" v={`${data?.twinCoverage ?? 0}%`} />
        <M t="System Health Score" v={`${data?.systemHealthScore ?? 0}%`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <Panel title="Autonomous Decision Activity Feed">
          {filteredEvents.map((e, i) => (
            <div key={i} style={{ borderLeft: "2px solid #22d3ee", paddingLeft: 10, marginBottom: 8 }}>
              <div style={{ color: "#93c5fd" }}>[{e.time}] {e.message}</div>
              <div style={{ color: "#a7f3d0", fontSize: 12 }}>Confidence: {e.confidence}% | Impact: {e.impact}</div>
            </div>
          ))}
        </Panel>
        <Panel title="System Stability Gauge">
          <div style={{ color:"#cbd5e1", marginBottom:6 }}>Autonomous Efficiency Score: <b>{data?.autonomousEfficiencyScore ?? 0}%</b></div>
          <div style={{ width:"100%", height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <CartesianGrid stroke="#1e293b" />
                <XAxis dataKey="idx" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area dataKey="confidence" stroke="#22d3ee" fill="rgba(34,211,238,0.25)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="AI Agent Operations Grid">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 8 }}>
          {(data?.agentMetrics ?? []).map((a) => (
            <div key={a.agent} style={{ border: "1px solid #1e293b", borderRadius: 10, padding: 8, background: "rgba(2,6,23,0.55)" }}>
              <div style={{ color:"#e2e8f0", fontWeight:700 }}>{a.agent}</div>
              <div style={{ color:"#a7f3d0", fontSize:12 }}>{a.status} | Health {a.health}%</div>
              <div style={{ color:"#94a3b8", fontSize:12 }}>Events {a.eventsProcessed} | Decisions {a.decisionsMade}</div>
              <div style={{ color:"#93c5fd", fontSize:12 }}>Last {a.lastExecution} | Confidence {a.avgConfidence}%</div>
              <div style={{ color: a.riskExposure==="Critical"?"#ef4444":a.riskExposure==="High"?"#f97316":"#facc15", fontSize:12 }}>{a.riskExposure} exposure</div>
            </div>
          ))}
        </div>
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Panel title="Risk Intelligence Center">
          <div style={{ width:"100%", height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(data?.riskInsights ?? []).map((r, i)=>({k:i+1, v:r.severity==="Critical"?95:r.severity==="High"?75:55, t:r.type}))}>
                <CartesianGrid stroke="#1e293b" />
                <XAxis dataKey="t" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="v" fill="#f43f5e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {(data?.riskInsights ?? []).map((r, i)=> <div key={i} style={{ color:"#cbd5e1", marginBottom:4 }}>{r.type} [{r.severity}] {r.trend} :: {r.detail}</div>)}
        </Panel>

        <Panel title="Financial Twin Coverage Dashboard">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap: 8 }}>
            <div style={{ width:"100%", height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={twinDist} dataKey="value" nameKey="name" outerRadius={70}>
                    <Cell fill="#22d3ee" /><Cell fill="#334155" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ width:"100%", height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid stroke="#1e293b" />
                  <XAxis dataKey="idx" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Line type="monotone" dataKey="volume" stroke="#4ade80" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Governance & Audit Console">
        {(data?.governanceEvents ?? []).map((g) => (
          <div key={g.id} style={{ display:"flex", justifyContent:"space-between", borderBottom:"1px solid #1e293b", padding:"8px 0" }}>
            <div style={{ color:"#cbd5e1" }}>{g.type} [{g.severity}] - {g.action}</div>
            <div style={{ color:"#93c5fd" }}>{g.status} | <button style={{ background:"none", border:"none", color:"#22d3ee", cursor:"pointer" }}>View Audit Trail ({g.auditId})</button></div>
          </div>
        ))}
      </Panel>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <div style={{ border:"1px solid #1e293b", borderRadius:14, background:"linear-gradient(145deg,#020617,#0b1220)", padding:12, animation:"fadeInUp 260ms ease" }}><div style={{ color:"#67e8f9", marginBottom:8 }}>{title}</div>{children}</div>;
}
function M({ t, v }: { t: string; v: string | number }) {
  return <div style={{ border:"1px solid #0f766e", borderRadius:12, background:"rgba(2,6,23,0.75)", padding:10 }}><div style={{ color:"#67e8f9", fontSize:12 }}>{t}</div><div style={{ color:"#e2e8f0", fontWeight:700, fontSize:22 }}>{v}</div></div>;
}
