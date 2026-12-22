import { Badge, Card, Chart, Progress, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Analytics overview", category: "Dashboard", description: "Traffic line chart, signups bar chart and channel breakdown.", height: 640 };

const traffic = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label, i) => ({ label, visitors: [4200, 5100, 4800, 6400, 7200, 8100][i], sessions: [3100, 3900, 3700, 4800, 5600, 6300][i] }));
const signups = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => ({ label, signups: [42, 58, 51, 73, 66, 34, 29][i] }));
const channels = [
  { name: "Organic search", pct: 44 },
  { name: "Direct", pct: 27 },
  { name: "Referral", pct: 18 },
  { name: "Social", pct: 11 },
];

export default function Dash03() {
  return (
    <div style={{ padding: "var(--ds-space-6)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", display: "grid", gap: "var(--ds-space-4)" }}>
      <Card title="Traffic">
        <Chart type="line" aria-label="Visitors and sessions" height={220} data={traffic}
          series={[{ key: "visitors", label: "Visitors" }, { key: "sessions", label: "Sessions" }]} legend tooltip grid />
      </Card>
      <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(260px, 1fr))", gap: "var(--ds-space-4)" }}>
        <Card title="Signups this week">
          <Chart type="bar" aria-label="Signups per day" height={200} data={signups} series={[{ key: "signups", label: "Signups" }]} tooltip grid />
        </Card>
        <Card title="Top channels">
          <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
            {channels.map((c, i) => (
              <div style={{ display: "grid", gap: "var(--ds-space-1)" }}>
                <div style={{ display: "flex", "justify-content": "space-between", color: "var(--ds-text)" }}>
                  <span>{c.name}</span>
                  <span style={{ display: "inline-flex", gap: "var(--ds-space-2)", "align-items": "center" }}>
                    {i === 0 && <Badge tone="success" size="sm">Top</Badge>}
                    <Text as="span" color="muted">{c.pct}%</Text>
                  </span>
                </div>
                <Progress value={c.pct} max={50} size="sm" label={c.name} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
