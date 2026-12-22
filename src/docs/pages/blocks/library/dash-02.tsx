import { createSignal } from "solid-js";
import { Card, Chart, Tabs, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Revenue chart with range tabs", category: "Dashboard", description: "Area chart card with 7d / 30d / 12m range switcher.", height: 540 };

const ranges: Record<string, { label: string; revenue: number; costs: number }[]> = {
  "7d": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => ({ label, revenue: [1.2, 1.8, 1.5, 2.4, 2.1, 1.6, 2.9][i] * 1000, costs: [0.7, 0.9, 0.8, 1.1, 1, 0.8, 1.2][i] * 1000 })),
  "30d": ["W1", "W2", "W3", "W4"].map((label, i) => ({ label, revenue: [9.4, 11.2, 10.1, 13.6][i] * 1000, costs: [5.1, 5.6, 5.3, 6.2][i] * 1000 })),
  "12m": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, revenue: [32, 35, 33, 41, 44, 47, 46, 52, 55, 58, 61, 68][i] * 1000, costs: [20, 21, 21, 24, 26, 27, 28, 30, 31, 33, 34, 36][i] * 1000 })),
};

export default function Dash02() {
  const [range, setRange] = createSignal("30d");
  const total = () => ranges[range()].reduce((s, r) => s + r.revenue, 0);
  return (
    <div style={{ padding: "var(--ds-space-6)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card>
        <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
          <div style={{ display: "flex", "flex-wrap": "wrap", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-3)" }}>
            <div>
              <h3 style={{ margin: 0, color: "var(--ds-text)" }}>Revenue</h3>
              <Text color="muted">Total ${total().toLocaleString("en-US")} in the selected period</Text>
            </div>
            <Tabs variant="secondary" size="sm" aria-label="Date range" value={range()} onChange={setRange}
              items={[{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }, { value: "12m", label: "12 months" }]} />
          </div>
          <Chart type="area" aria-label="Revenue and costs" height={260} data={ranges[range()]}
            series={[{ key: "revenue", label: "Revenue" }, { key: "costs", label: "Costs" }]}
            legend tooltip grid formatValue={(v) => `$${v.toLocaleString("en-US")}`} />
        </div>
      </Card>
    </div>
  );
}
