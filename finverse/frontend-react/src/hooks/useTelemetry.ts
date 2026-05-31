import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import type { TelemetryPoint } from "../types/telemetry";

export function useTelemetry() {
  const [data, setData] = useState<TelemetryPoint[]>([]);

  useEffect(() => {
    const client = new Client({ brokerURL: "ws://localhost:8081/ws", reconnectDelay: 3000 });

    client.onConnect = () => {
      client.subscribe("/topic/telemetry", (frame) => {
        const point = JSON.parse(frame.body) as TelemetryPoint;
        point.timestamp = new Date(point.timestamp).toLocaleTimeString();
        setData((prev) => [...prev.slice(-30), point]);
      });
    };

    client.activate();

    const fallback = setInterval(() => {
      setData((prev) => [
        ...prev.slice(-30),
        {
          timestamp: new Date().toLocaleTimeString(),
          riskScore: 40 + Math.floor(Math.random() * 45),
          fraudAlerts: Math.floor(Math.random() * 5),
          healthScore: 50 + Math.floor(Math.random() * 45),
          activeAgents: 4 + Math.floor(Math.random() * 3)
        }
      ]);
    }, 3000);

    return () => {
      clearInterval(fallback);
      client.deactivate();
    };
  }, []);

  return data;
}
