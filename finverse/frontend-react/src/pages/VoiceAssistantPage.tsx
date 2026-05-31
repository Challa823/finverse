import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";

type VoiceResponse = {
  responseId: string;
  transcript: string;
  aiResponse: string;
  confidence: number;
  involvedAgents: string[];
  actionsSuggested: string[];
  generatedInsights: string[];
  timestamp: string;
  voiceAudioUrl?: string | null;
};

export default function VoiceAssistantPage() {
  const { token } = useAuth();
  const [transcript, setTranscript] = useState("");
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [micError, setMicError] = useState("");
  const [history, setHistory] = useState<VoiceResponse[]>([]);
  const sessionId = "voice-session-default";

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }), [token]);

  const speak = (text: string) => window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));

  const loadHistory = async () => {
    if (!token) return;
    const res = await fetch(`http://localhost:8080/api/voice/history?sessionId=${sessionId}`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setHistory(await res.json());
  };

  useEffect(() => {
    loadHistory();
  }, [token]);

  const submitQuery = async (text: string) => {
    if (!token || !text.trim()) return;
    setThinking(true);
    const res = await fetch("http://localhost:8080/api/voice/query", {
      method: "POST",
      headers,
      body: JSON.stringify({
        userId: "user-salaried-001",
        transcript: text,
        sessionId,
        timestamp: new Date().toISOString(),
      }),
    });
    if (res.ok) {
      const payload: VoiceResponse = await res.json();
      setHistory((prev) => [...prev, payload]);
      speak(payload.aiResponse);
    }
    setThinking(false);
  };

  const startListening = async () => {
    setMicError("");
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicError("Microphone permission denied. Please allow microphone access.");
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError("Speech recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);
    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      await submitQuery(text);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const quickPrompts = [
    "Show my financial twin summary.",
    "Why did my financial health score decrease?",
    "Show suspicious transactions.",
    "How much did I spend on food this month?",
    "Should I increase SIP investments?",
    "Explain current operational risks.",
  ];

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0, color: "#67e8f9" }}>AI Conversational Financial Copilot</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 12 }}>
        <div style={{ border: "1px solid #14532d", borderRadius: 12, background: "rgba(15,23,42,0.8)", padding: 14 }}>
          <div
            style={{
              margin: "4px auto 12px",
              width: 140,
              height: 140,
              borderRadius: 999,
              border: `2px solid ${listening ? "#22d3ee" : thinking ? "#a78bfa" : "#334155"}`,
              boxShadow: listening ? "0 0 30px rgba(34,211,238,0.5)" : thinking ? "0 0 24px rgba(167,139,250,0.45)" : "none",
              display: "grid",
              placeItems: "center",
              animation: listening ? "pulse 1s infinite" : "none",
            }}
          >
            <div style={{ color: "#cbd5e1", fontWeight: 700 }}>{listening ? "Listening" : thinking ? "Thinking" : "Ready"}</div>
          </div>
          <button onClick={startListening} style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: 0, background: listening ? "#f97316" : "#22d3ee", fontWeight: 700 }}>
            {listening ? "Listening..." : "Start Voice Query"}
          </button>
          <div style={{ marginTop: 8, color: "#cbd5e1" }}>
            <b>Heard:</b> {transcript || "-"}
          </div>
          {micError && <div style={{ marginTop: 8, color: "#fda4af" }}>{micError}</div>}
          <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
            {quickPrompts.map((p) => (
              <button key={p} onClick={() => { setInput(p); submitQuery(p); }} style={{ textAlign: "left", border: "1px solid #334155", background: "#020617", color: "#a5f3fc", borderRadius: 8, padding: "6px 8px" }}>
                {p}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 8, display: "flex", gap: 6 }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type fallback query..." style={{ flex: 1, borderRadius: 8, border: "1px solid #334155", background: "#020617", color: "#cbd5e1", padding: "8px 10px" }} />
            <button onClick={() => { submitQuery(input); setInput(""); }} style={{ border: 0, borderRadius: 8, background: "#22c55e", color: "white", padding: "8px 10px" }}>
              Send
            </button>
          </div>
        </div>

        <div style={{ border: "1px solid #1e293b", borderRadius: 12, background: "rgba(2,6,23,0.75)", padding: 12, maxHeight: 560, overflowY: "auto" }}>
          <div style={{ color: "#67e8f9", marginBottom: 8 }}>Conversation Timeline</div>
          {history.length === 0 && <div style={{ color: "#94a3b8" }}>Ask about health, risk, fraud, spending, investments, or operations.</div>}
          {history.map((h) => (
            <div key={h.responseId} style={{ marginBottom: 10, border: "1px solid #334155", borderRadius: 10, padding: 10, background: "rgba(15,23,42,0.7)" }}>
              <div style={{ color: "#a5f3fc", marginBottom: 4 }}>
                <b>You:</b> {h.transcript}
              </div>
              <div style={{ color: "#cbd5e1", marginBottom: 6 }}>
                <b>Assistant:</b> {h.aiResponse}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                {h.involvedAgents?.map((a) => (
                  <span key={a} style={{ border: "1px solid #0ea5e9", color: "#38bdf8", borderRadius: 999, fontSize: 12, padding: "2px 8px" }}>
                    {a}
                  </span>
                ))}
                <span style={{ border: "1px solid #22c55e", color: "#86efac", borderRadius: 999, fontSize: 12, padding: "2px 8px" }}>Confidence {h.confidence}%</span>
              </div>
              {h.actionsSuggested?.length > 0 && (
                <div style={{ color: "#a7f3d0", fontSize: 12 }}>
                  <b>Actions:</b> {h.actionsSuggested.join(" | ")}
                </div>
              )}
              {h.generatedInsights?.length > 0 && (
                <div style={{ color: "#94a3b8", fontSize: 12 }}>
                  <b>Insights:</b> {h.generatedInsights.join(" | ")}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={{ border: "1px solid #1e293b", borderRadius: 12, background: "rgba(2,6,23,0.75)", padding: 12 }}>
        <div style={{ color: "#67e8f9", marginBottom: 8 }}>Live Financial Insight Widgets</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 8 }}>
          <Widget t="Mode" v={thinking ? "AI Reasoning" : listening ? "Voice Capture" : "Idle"} />
          <Widget t="Session" v={sessionId} />
          <Widget t="Conversation Turns" v={history.length} />
          <Widget t="Voice Status" v={listening ? "Microphone Active" : "Standby"} />
        </div>
      </div>
      <style>{`@keyframes pulse {0%{transform:scale(1)}50%{transform:scale(1.04)}100%{transform:scale(1)}}`}</style>
    </div>
  );
}

function Widget({ t, v }: { t: string; v: string | number }) {
  return (
    <div style={{ border: "1px solid #334155", borderRadius: 10, background: "rgba(15,23,42,0.7)", padding: 8 }}>
      <div style={{ color: "#67e8f9", fontSize: 12 }}>{t}</div>
      <div style={{ color: "#e2e8f0", fontWeight: 700 }}>{v}</div>
    </div>
  );
}
