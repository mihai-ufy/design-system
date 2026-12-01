import { For } from "solid-js";
import { Badge, Card } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "KPI stat cards", category: "Dashboard", description: "Row of metric cards with delta badges and sparklines.", height: 320 };

const stats = [
  { label: "Total revenue", value: "$45,231", delta: "+20.1%", up: true, points: [8, 10, 9, 13, 12, 16, 18, 22] },
  { label: "Active users", value: "2,350", delta: "+12.4%", up: true, points: [10, 12, 11, 14, 15, 14, 18, 19] },
  { label: "Churn rate", value: "2.4%", delta: "-0.6%", up: true, points: [20, 18, 19, 16, 15, 14, 13, 12] },
  { label: "Refunds", value: "$1,204", delta: "+8.2%", up: false, points: [6, 7, 6, 9, 8, 11, 12, 14] },
];

function Spark(props: { points: number[] }) {
  const max = Math.max(...props.points), min = Math.min(...props.points);
  const d = props.points.map((p, i) => `${i ? "L" : "M"}${(i / (props.points.length - 1)) * 100},${28 - ((p - min) / (max - min || 1)) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" style={{ width: "100%", height: "32px", color: "var(--ds-primary)" }} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export default function Dash01() {
  return (
    <div style={{ padding: "var(--ds-space-6)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--ds-space-4)" }}>
        <For each={stats}>{(s) => (
          <Card>
            <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
              <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-2)" }}>
                <span style={{ color: "var(--ds-text-muted)" }}>{s.label}</span>
                <Badge tone={s.up ? "success" : "danger"} size="sm">{s.delta}</Badge>
              </div>
              <div style={{ "font-size": "var(--ds-text-2xl, 1.75rem)", "font-weight": 600, color: "var(--ds-text)" }}>{s.value}</div>
              <Spark points={s.points} />
              <span style={{ color: "var(--ds-text-muted)", "font-size": "0.8125rem" }}>vs. previous 30 days</span>
            </div>
          </Card>
        )}</For>
      </div>
    </div>
  );
}
