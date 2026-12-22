import { For, createSignal } from "solid-js";
import { Badge, Calendar, Card, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Calendar with agenda", category: "Application", description: "Month calendar next to the agenda for the selected day.", height: 460 };

const events = [
  { t: "09:00", n: "Standup", tone: "info" as const, l: "Team" },
  { t: "11:30", n: "Design review", tone: "success" as const, l: "Product" },
  { t: "14:00", n: "1:1 with Ana", tone: "neutral" as const, l: "People" },
  { t: "16:30", n: "Release checklist", tone: "warning" as const, l: "Eng" },
];

export default function App05() {
  const [date, setDate] = createSignal<Date>(new Date());
  const label = () => date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  // Vary the agenda a little per day so selection feels live.
  const list = () => events.slice(0, 2 + (date().getDate() % 3));
  return (
    <div style={{ height: "100%", padding: "var(--ds-space-5)", "box-sizing": "border-box", background: "var(--ds-bg-alt)", display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-4)", "align-items": "flex-start", "overflow-y": "auto" }}>
      <Card style={{ width: "fit-content" }}><Calendar value={date()} onChange={setDate} /></Card>
      <Card title={label()} style={{ flex: "1 1 260px" }}>
        <ul style={{ margin: 0, padding: 0, "list-style": "none", display: "grid", gap: "var(--ds-space-3)" }}>
          <For each={list()}>{(e) => (
            <li style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-3)" }}>
              <Text mono size="sm" color="muted" style={{ width: "48px" }}>{e.t}</Text>
              <Text weight="medium" style={{ flex: 1 }}>{e.n}</Text>
              <Badge tone={e.tone} size="sm">{e.l}</Badge>
            </li>
          )}</For>
        </ul>
      </Card>
    </div>
  );
}
