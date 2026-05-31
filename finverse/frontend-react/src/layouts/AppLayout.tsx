import React, { useEffect, useMemo, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { Sidebar } from "../components/Sidebar";
import { NotificationsPanel } from "../components/NotificationsPanel";
import { useAuth } from "../auth/AuthContext";

type ThemeDef = {
  key: string;
  label: string;
  colors: [string, string, string];
  vars: Record<string, string>;
};

const THEME_STORAGE_KEY = "finverse.theme";

const THEMES: ThemeDef[] = [
  {
    key: "default-white-logo",
    label: "Default White - Logo Color Theme",
    colors: ["#ffffff", "#2563eb", "#0ea5e9"],
    vars: {
      "--fv-bg": "radial-gradient(circle at 10% 10%, #f8fbff 0%, #eef5ff 55%, #e7f0ff 100%)",
      "--fv-text": "#0f172a",
      "--fv-header-bg": "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(241,245,249,0.95))",
      "--fv-header-border": "#cbd5e1",
      "--fv-header-title": "#0f172a",
      "--fv-header-subtitle": "#1d4ed8",
      "--fv-panel-bg": "rgba(255,255,255,0.82)",
      "--fv-panel-border": "#cbd5e1",
      "--fv-button-bg": "#e2e8f0",
      "--fv-button-text": "#0f172a",
      "--fv-button-strong-bg": "#2563eb",
      "--fv-button-strong-text": "#eff6ff"
    }
  },
  {
    key: "dark-neon-finance",
    label: "Dark Neon Finance Theme",
    colors: ["#020617", "#06b6d4", "#22d3ee"],
    vars: {
      "--fv-bg": "radial-gradient(circle at 12% 8%, #10223a 0%, #020617 45%, #010309 100%)",
      "--fv-text": "#dbeafe",
      "--fv-header-bg": "linear-gradient(180deg, rgba(15,23,42,0.92), rgba(2,6,23,0.92))",
      "--fv-header-border": "#1e293b",
      "--fv-header-title": "#e2e8f0",
      "--fv-header-subtitle": "#7dd3fc",
      "--fv-panel-bg": "rgba(15,23,42,0.74)",
      "--fv-panel-border": "#1e293b",
      "--fv-button-bg": "#1e293b",
      "--fv-button-text": "#dbeafe",
      "--fv-button-strong-bg": "#0e7490",
      "--fv-button-strong-text": "#ecfeff"
    }
  },
  {
    key: "royal-blue-enterprise",
    label: "Royal Blue Enterprise Theme",
    colors: ["#0b1025", "#1d4ed8", "#93c5fd"],
    vars: {
      "--fv-bg": "linear-gradient(135deg, #0b1025 0%, #1d4ed8 55%, #1e3a8a 100%)",
      "--fv-text": "#f8fafc",
      "--fv-header-bg": "linear-gradient(180deg, rgba(15,23,42,0.84), rgba(30,58,138,0.82))",
      "--fv-header-border": "#1d4ed8",
      "--fv-header-title": "#f8fafc",
      "--fv-header-subtitle": "#bfdbfe",
      "--fv-panel-bg": "rgba(15,23,42,0.58)",
      "--fv-panel-border": "#3b82f6",
      "--fv-button-bg": "#1e3a8a",
      "--fv-button-text": "#dbeafe",
      "--fv-button-strong-bg": "#60a5fa",
      "--fv-button-strong-text": "#0c1f52"
    }
  },
  {
    key: "purple-ai-gradient",
    label: "Purple AI Gradient Theme",
    colors: ["#2e1065", "#8b5cf6", "#d8b4fe"],
    vars: {
      "--fv-bg": "linear-gradient(145deg, #120427 0%, #2e1065 40%, #4c1d95 100%)",
      "--fv-text": "#f5f3ff",
      "--fv-header-bg": "linear-gradient(180deg, rgba(49, 18, 89, 0.85), rgba(30, 27, 75, 0.78))",
      "--fv-header-border": "#7c3aed",
      "--fv-header-title": "#f5f3ff",
      "--fv-header-subtitle": "#ddd6fe",
      "--fv-panel-bg": "rgba(76,29,149,0.38)",
      "--fv-panel-border": "#8b5cf6",
      "--fv-button-bg": "#5b21b6",
      "--fv-button-text": "#ede9fe",
      "--fv-button-strong-bg": "#a78bfa",
      "--fv-button-strong-text": "#2e1065"
    }
  },
  {
    key: "black-gold-premium",
    label: "Premium Black & Gold Theme",
    colors: ["#020202", "#f59e0b", "#fbbf24"],
    vars: {
      "--fv-bg": "linear-gradient(135deg, #020202 0%, #111111 60%, #1f1a12 100%)",
      "--fv-text": "#fef3c7",
      "--fv-header-bg": "linear-gradient(180deg, rgba(10,10,10,0.94), rgba(30,20,8,0.9))",
      "--fv-header-border": "#b45309",
      "--fv-header-title": "#fde68a",
      "--fv-header-subtitle": "#fbbf24",
      "--fv-panel-bg": "rgba(30, 21, 9, 0.56)",
      "--fv-panel-border": "#f59e0b",
      "--fv-button-bg": "#3f2a13",
      "--fv-button-text": "#fef3c7",
      "--fv-button-strong-bg": "#f59e0b",
      "--fv-button-strong-text": "#1f1304"
    }
  },
  {
    key: "cyber-cyan-tech",
    label: "Cyber Cyan Tech Theme",
    colors: ["#03131a", "#06b6d4", "#67e8f9"],
    vars: {
      "--fv-bg": "linear-gradient(135deg, #03131a 0%, #0b2a36 50%, #124357 100%)",
      "--fv-text": "#e6fffb",
      "--fv-header-bg": "linear-gradient(180deg, rgba(3, 19, 26, 0.9), rgba(8, 47, 73, 0.86))",
      "--fv-header-border": "#0891b2",
      "--fv-header-title": "#e6fffb",
      "--fv-header-subtitle": "#67e8f9",
      "--fv-panel-bg": "rgba(6, 46, 65, 0.54)",
      "--fv-panel-border": "#22d3ee",
      "--fv-button-bg": "#0e7490",
      "--fv-button-text": "#ecfeff",
      "--fv-button-strong-bg": "#67e8f9",
      "--fv-button-strong-text": "#083344"
    }
  }
];

function applyThemeVars(theme: ThemeDef) {
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([k, v]) => root.style.setProperty(k, v));
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const openSettings = () => alert("Settings panel coming next. Use this for API keys, notifications, and preferences.");
  const openProfile = () => alert(`Profile: ${user?.username ?? "User"} (${user?.role ?? "role"})`);

  const [themeKey, setThemeKey] = useState<string>(() => {
    if (typeof window === "undefined") return THEMES[0].key;
    return localStorage.getItem(THEME_STORAGE_KEY) ?? THEMES[0].key;
  });
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const activeTheme = useMemo(() => THEMES.find((t) => t.key === themeKey) ?? THEMES[0], [themeKey]);

  useEffect(() => {
    applyThemeVars(activeTheme);
    localStorage.setItem(THEME_STORAGE_KEY, activeTheme.key);
  }, [activeTheme]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "var(--fv-bg)", color: "var(--fv-text)", fontFamily: "Segoe UI, sans-serif" }}>
      <div
        style={{
          padding: 18,
          borderBottom: "1px solid var(--fv-header-border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "var(--fv-header-bg)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src="/finverse-logo.png" alt="FINVERSE Logo" style={{ width: 260, height: 94, objectFit: "contain", borderRadius: 10, background: "transparent", padding: 0, filter: "drop-shadow(0 8px 24px rgba(14,165,233,0.28))" }} />
          <div>
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ margin: 0, color: "var(--fv-header-title)", fontWeight: 900, letterSpacing: 1.1, fontSize: 24, lineHeight: 1 }}>
              FINVERSE
            </motion.div>
            <div style={{ color: "var(--fv-header-subtitle)", fontSize: 13, lineHeight: 1.2, textTransform: "uppercase", letterSpacing: 1.1, fontWeight: 700 }}>Autonomous Financial</div>
            <div style={{ color: "var(--fv-header-subtitle)", fontSize: 13, lineHeight: 1.2, textTransform: "uppercase", letterSpacing: 1.1, fontWeight: 700 }}>Digital Twin Ecosystem</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "var(--fv-text)", background: "var(--fv-panel-bg)", border: "1px solid var(--fv-panel-border)", borderRadius: 12, padding: "6px 8px", position: "relative" }}>
          <div ref={menuRef} style={{ position: "relative" }}>
            <button
              onClick={() => setOpen((v) => !v)}
              style={{ borderRadius: 8, border: "1px solid var(--fv-panel-border)", padding: "6px 10px", background: "var(--fv-button-bg)", color: "var(--fv-button-text)", display: "flex", alignItems: "center", gap: 8 }}
              title="Theme"
            >
              Theme
              <span style={{ width: 14, height: 14, borderRadius: 999, background: `linear-gradient(135deg, ${activeTheme.colors[0]}, ${activeTheme.colors[1]}, ${activeTheme.colors[2]})`, border: "1px solid rgba(148,163,184,0.55)" }} />
            </button>
            {open ? (
              <div className="fv-theme-menu">
                {[{ key: activeTheme.key, label: "Current Theme", colors: activeTheme.colors, vars: activeTheme.vars } as ThemeDef, ...THEMES.filter((t) => t.key !== activeTheme.key)].map((theme) => (
                  <button
                    key={theme.label === "Current Theme" ? `current-${theme.key}` : theme.key}
                    className="fv-theme-option"
                    onClick={() => {
                      setThemeKey(theme.key);
                      setOpen(false);
                    }}
                    type="button"
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 12, height: 12, borderRadius: 99, background: theme.colors[0], border: "1px solid rgba(148,163,184,0.45)" }} />
                      <span>{theme.label}</span>
                    </span>
                    <span style={{ display: "flex", gap: 4 }}>
                      {theme.colors.map((c) => (
                        <span key={c} style={{ width: 10, height: 10, borderRadius: 99, background: c, border: "1px solid rgba(148,163,184,0.45)" }} />
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button style={{ borderRadius: 8, border: 0, padding: "6px 10px", background: "var(--fv-button-bg)", color: "var(--fv-button-text)" }} title="Notifications">Bell</button>
          <button onClick={openProfile} style={{ borderRadius: 8, border: 0, padding: "6px 10px", background: "var(--fv-button-strong-bg)", color: "var(--fv-button-strong-text)" }} title="Profile">User</button>
          <button onClick={openSettings} style={{ borderRadius: 8, border: 0, padding: "6px 10px", background: "var(--fv-button-bg)", color: "var(--fv-button-text)" }} title="Settings">Settings</button>
          <button onClick={logout} style={{ borderRadius: 8, border: 0, padding: "6px 10px", background: "var(--fv-button-bg)", color: "var(--fv-button-text)" }} title="Logout">Logout</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr 320px", minHeight: "calc(100vh - 72px)" }}>
        <Sidebar />
        <main style={{ padding: 16 }}>
          <Outlet />
        </main>
        <div style={{ padding: 16 }}>
          <NotificationsPanel />
        </div>
      </div>
    </div>
  );
}

