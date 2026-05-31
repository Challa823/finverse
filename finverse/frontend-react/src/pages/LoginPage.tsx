import React from "react";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getDefaultRoute } from "../auth/roleAccess";

export default function LoginPage() {
  const [username, setUsername] = useState("analyst");
  const [password, setPassword] = useState("finverse123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) throw new Error("Invalid credentials");
      const payload = await res.json();
      login(payload.token, { username: payload.username, role: payload.role });
      navigate(getDefaultRoute(payload.role), { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "radial-gradient(circle at 10% 10%, #10223a 0%, #020617 45%, #010309 100%)", color: "#dbeafe", fontFamily: "Segoe UI, sans-serif" }}>
      <form onSubmit={onSubmit} style={{ width: 360, border: "1px solid #334155", borderRadius: 16, padding: 20, background: "rgba(2,6,23,0.75)" }}>
        <h2 style={{ marginTop: 0, color: "#22d3ee" }}>FINVERSE Login</h2>
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: "100%", margin: "6px 0 12px", padding: 10, borderRadius: 8 }} />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%", margin: "6px 0 12px", padding: 10, borderRadius: 8 }} />
        {error && <div style={{ color: "#fb7185", marginBottom: 10 }}>{error}</div>}
        <button disabled={loading} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#22d3ee", border: 0, fontWeight: 700 }}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}

