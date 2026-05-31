import { useEffect, useState } from "react";
import type { DashboardMetrics, DecisionView } from "../types/gateway";

export function useGatewayData(token: string | null) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [decisions, setDecisions] = useState<DecisionView[]>([]);
  const [twinSummary, setTwinSummary] = useState<any>(null);
  const [spendingInsights, setSpendingInsights] = useState<Record<string, number>>({});
  const [fraudAlerts, setFraudAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      const headers = { Authorization: `Bearer ${token}` };
      const [m, d] = await Promise.all([
        fetch("http://localhost:8080/api/dashboard/metrics", { headers }),
        fetch("http://localhost:8080/api/decisions", { headers })
      ]);
      const [t, s, f] = await Promise.all([
        fetch("http://localhost:8080/api/aa/twin-summary", { headers }),
        fetch("http://localhost:8080/api/aa/spending-insights", { headers }),
        fetch("http://localhost:8080/api/aa/fraud-alerts", { headers }),
      ]);
      if (m.ok) setMetrics(await m.json());
      if (d.ok) setDecisions(await d.json());
      if (t.ok) setTwinSummary(await t.json());
      if (s.ok) setSpendingInsights(await s.json());
      if (f.ok) setFraudAlerts(await f.json());
    };
    load();
    const id = setInterval(load, 8000);
    return () => clearInterval(id);
  }, [token]);

  return { metrics, decisions, twinSummary, spendingInsights, fraudAlerts };
}
