import React from "react";
export function MetricCard({ title, value, tone }: { title: string; value: string | number; tone: string }) {
  return (
    <div style={{ border: `1px solid ${tone}`, background: "rgba(2,6,23,0.7)", borderRadius: 14, padding: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.8 }}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: tone }}>{value}</div>
    </div>
  );
}

