import { For, createSignal } from "solid-js";
import { Avatar, Badge, Button, Card, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Kanban board", category: "Application", description: "Columns of task cards; move a card to the next column with one click.", height: 520 };

type Task = { id: number; title: string; tag: string; who: string };
const cols = ["To do", "In progress", "Done"];
const tones = { Design: "info", Bug: "danger", Feature: "success", Docs: "neutral" } as const;

export default function App04() {
  const [tasks, setTasks] = createSignal<(Task & { col: number })[]>([
    { id: 1, title: "Design onboarding flow", tag: "Design", who: "Ana Torres", col: 0 },
    { id: 2, title: "Fix date picker overflow", tag: "Bug", who: "Leo Park", col: 0 },
    { id: 3, title: "Add CSV export", tag: "Feature", who: "Priya Nair", col: 1 },
    { id: 4, title: "Write migration guide", tag: "Docs", who: "Sam Rivera", col: 1 },
    { id: 5, title: "Dark mode tokens", tag: "Design", who: "Ana Torres", col: 2 },
  ]);
  const move = (id: number) => setTasks((t) => t.map((x) => (x.id === id ? { ...x, col: (x.col + 1) % cols.length } : x)));
  return (
    <div style={{ height: "100%", padding: "var(--ds-space-4)", "box-sizing": "border-box", background: "var(--ds-bg-alt)", display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--ds-space-3)", "align-items": "start", "overflow-y": "auto" }}>
      <For each={cols}>{(c, ci) => (
        <section aria-label={c} style={{ display: "grid", gap: "var(--ds-space-2)" }}>
          <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)" }}>
            <Text weight="semibold">{c}</Text><Badge size="sm">{tasks().filter((t) => t.col === ci()).length}</Badge>
          </div>
          <For each={tasks().filter((t) => t.col === ci())}>{(t) => (
            <Card padding="sm">
              <div style={{ display: "grid", gap: "var(--ds-space-2)" }}>
                <Text weight="medium">{t.title}</Text>
                <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between" }}>
                  <Badge tone={tones[t.tag as keyof typeof tones]} size="sm">{t.tag}</Badge>
                  <span style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)" }}>
                    <Avatar name={t.who} size="xs" />
                    <Button size="sm" variant="ghost" aria-label={`Move ${t.title}`} onClick={() => move(t.id)}>Move</Button>
                  </span>
                </div>
              </div>
            </Card>
          )}</For>
        </section>
      )}</For>
    </div>
  );
}
