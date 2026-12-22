import { For } from "solid-js";
import { Badge, Capacity, Card, Gauge, Progress, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Project status overview", category: "Dashboard", description: "Project progress bars, health gauges and capacity meters.", height: 520 };

const projects = [
  { name: "Website redesign", status: "On track", tone: "success" as const, value: 72 },
  { name: "Mobile app v2", status: "At risk", tone: "warning" as const, value: 41 },
  { name: "API migration", status: "Delayed", tone: "danger" as const, value: 23 },
  { name: "Docs overhaul", status: "On track", tone: "success" as const, value: 88 },
];
const teams = [{ name: "Design", value: 55 }, { name: "Engineering", value: 82 }, { name: "QA", value: 96 }];

export default function Dash05() {
  return (
    <div style={{ padding: "var(--ds-space-6)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(280px, 1fr))", gap: "var(--ds-space-4)", "align-content": "start" }}>
      <Card title="Projects">
        <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
          <For each={projects}>{(p) => (
            <div style={{ display: "grid", gap: "var(--ds-space-2)" }}>
              <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", color: "var(--ds-text)" }}>
                <span>{p.name}</span><Badge tone={p.tone} size="sm">{p.status}</Badge>
              </div>
              <Progress value={p.value} label={`${p.name} progress`} showValue tone={p.tone === "danger" ? "danger" : p.tone === "success" ? "success" : "primary"} />
            </div>
          )}</For>
        </div>
      </Card>
      <div style={{ display: "grid", gap: "var(--ds-space-4)", "align-content": "start" }}>
        <Card title="Health score">
          <div style={{ display: "flex", "justify-content": "space-around", "flex-wrap": "wrap", gap: "var(--ds-space-4)" }}>
            <div style={{ display: "grid", "justify-items": "center", gap: "var(--ds-space-2)" }}><Gauge value={86} tone="success" size="lg" label="Delivery" /><Text as="span" color="muted">Delivery</Text></div>
            <div style={{ display: "grid", "justify-items": "center", gap: "var(--ds-space-2)" }}><Gauge value={58} size="lg" label="Quality" /><Text as="span" color="muted">Quality</Text></div>
            <div style={{ display: "grid", "justify-items": "center", gap: "var(--ds-space-2)" }}><Gauge value={24} tone="danger" size="lg" label="Budget" /><Text as="span" color="muted">Budget</Text></div>
          </div>
        </Card>
        <Card title="Team capacity">
          <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
            <For each={teams}>{(t) => (
              <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-3)", color: "var(--ds-text)" }}>
                <span style={{ width: "96px", "flex-shrink": 0 }}>{t.name}</span>
                <Capacity value={t.value} label={`${t.name} capacity`} style={{ flex: 1 }} />
                <Text as="span" color="muted" style={{ width: "40px", "text-align": "end" }}>{t.value}%</Text>
              </div>
            )}</For>
          </div>
        </Card>
      </div>
    </div>
  );
}
