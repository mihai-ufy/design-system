import { For } from "solid-js";
import { Badge, Button, Card, Progress, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Usage and billing meters", category: "Dashboard", description: "Plan summary with metered usage and an upgrade prompt.", height: 520 };

const meters = [
  { name: "Bandwidth", used: 742, limit: 1000, unit: "GB" },
  { name: "Build minutes", used: 4380, limit: 6000, unit: "min" },
  { name: "Storage", used: 96, limit: 100, unit: "GB" },
  { name: "Team seats", used: 8, limit: 20, unit: "seats" },
];

export default function Dash06() {
  return (
    <div style={{ padding: "var(--ds-space-6)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card style={{ "max-width": "640px", margin: "0 auto" }}
        footer={<div style={{ flex: 1, display: "flex", "justify-content": "space-between", "align-items": "center", "flex-wrap": "wrap", gap: "var(--ds-space-3)" }}>
          <Text as="span" size="xs" color="muted">Resets on Jan 1, 2027</Text>
          <Button size="sm">Upgrade plan</Button>
        </div>}>
        <div style={{ display: "grid", gap: "var(--ds-space-5)" }}>
          <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", "flex-wrap": "wrap", gap: "var(--ds-space-2)" }}>
            <div>
              <div style={{ display: "flex", gap: "var(--ds-space-2)", "align-items": "center" }}>
                <h3 style={{ margin: 0, color: "var(--ds-text)" }}>Pro plan</h3><Badge tone="info" size="sm">Monthly</Badge>
              </div>
              <Text color="muted">Next invoice: $49.00 on Jan 1</Text>
            </div>
            <div style={{ color: "var(--ds-text)", "font-size": "1.5rem", "font-weight": 600 }}>$49<Text as="span" size="sm" color="muted">/mo</Text></div>
          </div>
          <For each={meters}>{(m) => {
            const pct = (m.used / m.limit) * 100;
            return (
              <div style={{ display: "grid", gap: "var(--ds-space-2)" }}>
                <div style={{ display: "flex", "justify-content": "space-between", color: "var(--ds-text)" }}>
                  <span>{m.name}</span>
                  <Text as="span" color="muted">{m.used.toLocaleString("en-US")} / {m.limit.toLocaleString("en-US")} {m.unit}</Text>
                </div>
                <Progress value={pct} label={`${m.name} usage`} tone={pct >= 90 ? "danger" : "primary"} />
              </div>
            );
          }}</For>
        </div>
      </Card>
    </div>
  );
}
