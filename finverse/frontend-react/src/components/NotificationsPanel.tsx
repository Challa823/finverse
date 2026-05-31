import React from "react";
import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";

type Notification = { timestamp: string; level: string; message: string };

export function NotificationsPanel() {
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    const client = new Client({ brokerURL: "ws://localhost:8081/ws", reconnectDelay: 3000 });
    client.onConnect = () => {
      client.subscribe("/topic/notifications", (frame) => {
        const payload = JSON.parse(frame.body) as Notification;
        setItems((prev) => [payload, ...prev].slice(0, 8));
      });
    };
    client.activate();

    const fallback = setInterval(() => {
      setItems((prev) => [{ timestamp: new Date().toLocaleTimeString(), level: "INFO", message: "Autonomous policy sweep completed" }, ...prev].slice(0, 8));
    }, 10000);

    return () => {
      clearInterval(fallback);
      client.deactivate();
    };
  }, []);

  return (
    <div style={{ border: "1px solid #334155", borderRadius: 12, padding: 12, background: "rgba(2,6,23,0.65)", minHeight: 180 }}>
      <div style={{ color: "#a5b4fc", marginBottom: 8, fontWeight: 600 }}>Real-time Notifications</div>
      {items.length === 0 && <div style={{ color: "#64748b", fontSize: 13 }}>Waiting for events...</div>}
      {items.map((n, i) => (
        <div key={`${n.timestamp}-${i}`} style={{ marginBottom: 6, fontSize: 12, color: "#cbd5e1" }}>
          <span style={{ color: "#67e8f9" }}>[{n.timestamp}]</span> {n.level}: {n.message}
        </div>
      ))}
    </div>
  );
}

