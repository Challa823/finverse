export type DecisionView = {
  id: number;
  eventType: string;
  correlationId: string;
  decision: string;
  createdAt: string;
};

export type DashboardMetrics = {
  total: number;
  fraud: number;
  risk: number;
  loan: number;
  investment: number;
  health: number;
};
