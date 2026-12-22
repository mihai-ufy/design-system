import { createSignal, For } from "solid-js";
import { Card, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle, Separator, Switch } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Notification preferences", category: "Settings", description: "Grouped notification toggles per channel using Switches.", height: 600 };

const groups = [
  { title: "Activity", items: [
    { id: "mentions", label: "Mentions and replies", hint: "When someone mentions you or replies to your comment.", on: true },
    { id: "assign", label: "Assigned to me", hint: "When a task or issue is assigned to you.", on: true },
    { id: "digest", label: "Weekly digest", hint: "A summary of what happened in your projects.", on: false },
  ] },
  { title: "Product", items: [
    { id: "release", label: "Release notes", hint: "New features and improvements.", on: false },
    { id: "security", label: "Security alerts", hint: "Sign-ins from new devices and suspicious activity.", on: true },
  ] },
];

export default function Set02() {
  const [state, setState] = createSignal<Record<string, boolean>>(Object.fromEntries(groups.flatMap((g) => g.items.map((i) => [i.id, i.on]))));
  const toggle = (id: string, v: boolean) => setState((s) => ({ ...s, [id]: v }));
  return (
    <div style={{ padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card title="Notifications" style={{ "max-width": "640px", margin: "0 auto" }}>
        <div style={{ display: "grid", gap: "var(--ds-space-5)" }}>
          <For each={groups}>{(g, gi) => (
            <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
              {gi() > 0 && <Separator />}
              <h3 style={{ margin: 0, "font-size": "var(--ds-text-sm, 0.875rem)", color: "var(--ds-text-muted)", "text-transform": "uppercase", "letter-spacing": "0.04em" }}>{g.title}</h3>
              <ItemGroup>
                <For each={g.items}>{(item) => (
                  <Item size="sm">
                    <ItemContent>
                      <ItemTitle>{item.label}</ItemTitle>
                      <ItemDescription>{item.hint}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Switch label={<span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>{item.label}</span>} checked={state()[item.id]} onChange={(v) => toggle(item.id, v)} />
                    </ItemActions>
                  </Item>
                )}</For>
              </ItemGroup>
            </div>
          )}</For>
        </div>
      </Card>
    </div>
  );
}
