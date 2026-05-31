import React, { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useAgentMonitoring } from "../hooks/useAgentMonitoring";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function AgentMonitoringPage() {
  const { token } = useAuth();
  const { data, feed } = useAgentMonitoring(token);
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    return data.agents.filter((a) => {
      const okTab = tab === "All" || a.status === tab;
      const okSearch = !q || a.name.toLowerCase().includes(q.toLowerCase());
      return okTab && okSearch;
    });
  }, [data, tab, q]);
  const chartData = filtered.map((a) => ({ name: a.name.replace("Agent",""), events: a.eventsProcessed, decisions: a.decisionsMade, latency: a.latencyMs }));

  const action = async (agentId: string, type: "logs" | "memory" | "explain" | "restart") => {
    if (!token) return;
    const method = type === "restart" || type === "explain" ? "POST" : "GET";
    const res = await fetch(`http://localhost:8080/api/agents/${agentId}/${type}`, { method, headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) alert(JSON.stringify(await res.json(), null, 2));
  };

  return (
    <div style={{ display:"grid", gap:12 }}>
      <h2 style={{ color:"#67e8f9", margin:0 }}>Multi-Agent Operations Console</h2>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:10 }}>
        <M t="Active Agents" v={data.activeAgents} />
        <M t="Running Agents" v={data.runningAgents} />
        <M t="Standby Agents" v={data.standbyAgents} />
        <M t="Total Decisions" v={data.totalDecisions} />
        <M t="Events Processed" v={data.eventsProcessed} />
        <M t="Average Confidence" v={`${data.averageConfidence}%`} />
        <M t="Average Health" v={`${data.averageHealth}%`} />
        <M t="Collaboration Links" v={data.agentCollaborationLinks} />
      </div>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {["All","Running","Standby","Warning","Failed"].map((x) => <button key={x} onClick={()=>setTab(x)} style={{ border:"1px solid #334155", borderRadius:999, padding:"6px 12px", background: tab===x?"#0f172a":"#020617", color: tab===x?"#67e8f9":"#cbd5e1" }}>{x}</button>)}
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search agent name" style={{ marginLeft:"auto", background:"#020617", color:"#cbd5e1", border:"1px solid #334155", borderRadius:8, padding:"6px 10px" }} />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:12 }}>
        <Panel title="Agent Communication Graph">
          <div style={{ color:"#cbd5e1" }}>FraudAgent {"->"} RiskAgent</div>
          <div style={{ color:"#cbd5e1" }}>RiskAgent {"->"} LoanAgent</div>
          <div style={{ color:"#cbd5e1" }}>SpendingAgent {"->"} InvestmentAgent</div>
          <div style={{ color:"#cbd5e1" }}>OpsAgent {"->"} All agents</div>
        </Panel>
        <Panel title="Live Activity Feed">
          {(feed.length ? feed : ["Waiting for live updates..."]).map((f, i) => <div key={i} style={{ color:"#93c5fd", marginBottom:6 }}>{f}</div>)}
        </Panel>
      </div>
      <Panel title="Agent Metrics Trend">
        <div style={{ width:"100%", height:220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="events" fill="#22d3ee" />
              <Bar dataKey="decisions" fill="#818cf8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,minmax(0,1fr))", gap:10 }}>
        {filtered.map((a) => (
          <div key={a.id} style={{ border:"1px solid #1e293b", borderRadius:12, padding:10, background:"linear-gradient(145deg,#020617,#0b1220)", boxShadow: a.status==="Running" ? "0 0 24px rgba(34,211,238,0.12)" : "none" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ color:"#e2e8f0", fontWeight:700 }}>{a.name}</div>
              <span style={{ border:`1px solid ${a.status==="Running"?"#22c55e":a.status==="Standby"?"#facc15":a.status==="Warning"?"#f97316":"#ef4444"}`, color:a.status==="Running"?"#22c55e":a.status==="Standby"?"#facc15":a.status==="Warning"?"#f97316":"#ef4444", borderRadius:999, fontSize:12, padding:"3px 8px" }}>{a.status}</span>
            </div>
            <div style={{ color:"#94a3b8", fontSize:12 }}>{a.type} | Last execution {a.lastExecution}</div>
            <div style={{ marginTop:6 }}>
              <P label="Health" value={a.healthScore} color="#22d3ee" />
              <P label="Confidence" value={a.confidenceAvg} color="#4ade80" />
            </div>
            <div style={{ color:"#cbd5e1", fontSize:12 }}>Events: {a.eventsProcessed} | Decisions: {a.decisionsMade} | Tasks: {a.activeTasks}</div>
            <div style={{ color:"#cbd5e1", fontSize:12 }}>Latency: {a.latencyMs}ms | CPU: {a.cpuUsage}% | Memory: {a.memoryUsage}%</div>
            <div style={{ color:"#a7f3d0", fontSize:12 }}>Objective: {a.currentObjective}</div>
            <div style={{ color:"#93c5fd", fontSize:12 }}>Recent: {a.recentDecision}</div>
            <div style={{ color:"#94a3b8", fontSize:12 }}>Connected: {a.connectedAgents.join(", ")}</div>
            <div style={{ display:"flex", gap:8, marginTop:8, flexWrap:"wrap" }}>
              <button onClick={() => action(a.id,"logs")} style={btn("#334155")}>View Logs</button>
              <button onClick={() => action(a.id,"memory")} style={btn("#475569")}>View Memory</button>
              <button onClick={() => action(a.id,"explain")} style={btn("#0ea5e9")}>Explain Agent Decision</button>
              <button onClick={() => action(a.id,"restart")} style={btn("#f97316")}>Restart Agent</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <div style={{ border:"1px solid #1e293b", borderRadius:14, background:"linear-gradient(145deg,#020617,#0b1220)", padding:12 }}><div style={{ color:"#67e8f9", marginBottom:8 }}>{title}</div>{children}</div>;
}
function M({ t, v }: { t: string; v: string | number }) {
  return <div style={{ border:"1px solid #0f766e", borderRadius:12, background:"rgba(2,6,23,0.75)", padding:10 }}><div style={{ color:"#67e8f9", fontSize:12 }}>{t}</div><div style={{ color:"#e2e8f0", fontSize:22, fontWeight:700 }}>{v}</div></div>;
}
function P({ label, value, color }: { label: string; value: number; color: string }) {
  return <div style={{ marginBottom:6 }}><div style={{ display:"flex", justifyContent:"space-between", color:"#cbd5e1", fontSize:12 }}><span>{label}</span><span>{value}%</span></div><div style={{ height:8, border:"1px solid #1e293b", borderRadius:999, background:"#0f172a", overflow:"hidden" }}><div style={{ width:`${value}%`, height:"100%", background: color }} /></div></div>;
}
function btn(color: string): React.CSSProperties {
  return { border:"none", borderRadius:8, padding:"6px 9px", background:color, color:"white", fontWeight:600, cursor:"pointer" };
}
