import { For, createSignal } from "solid-js";
import { Avatar, Badge, Button, CommandMenu, Popover, Text } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Command palette and notifications bar", category: "Application", description: "Top bar with a search trigger opening a command palette and a notifications popover.", height: 420 };

const notes = [
  { who: "Ana Torres", what: "commented on Roadmap Q3", when: "2m" },
  { who: "Leo Park", what: "assigned you to Fix overflow", when: "1h" },
  { who: "Priya Nair", what: "approved your pull request", when: "3h" },
];

export default function App06() {
  const [open, setOpen] = createSignal(false);
  const [last, setLast] = createSignal("None yet");
  const run = (n: string) => () => setLast(n);
  return (
    <div style={{ height: "100%", background: "var(--ds-bg-alt)" }}>
      <header style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-3)", padding: "var(--ds-space-3) var(--ds-space-4)", background: "var(--ds-surface)", "border-bottom": "1px solid var(--ds-border)" }}>
        <Text weight="semibold">Console</Text>
        <Button variant="secondary" size="sm" prefix={<Icon name="search" size="sm" />} onClick={() => setOpen(true)} style={{ flex: "1 1 160px", "min-width": 0, "max-width": "320px", display: "grid", "grid-template-columns": "auto minmax(0, 1fr)" }}>
          <span style={{ display: "block", color: "var(--ds-text-muted)", "text-align": "start", overflow: "hidden", "text-overflow": "ellipsis" }}>Search or run a command...</span>
        </Button>
        <div style={{ "margin-inline-start": "auto", display: "flex", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <Popover placement="bottom-end" title="Notifications" trigger={<span style={{ display: "inline-flex", gap: "var(--ds-space-2)", "align-items": "center" }}><Icon name="bell" size="sm" />Alerts <Badge tone="danger" size="sm">3</Badge></span>}>
            <ul style={{ margin: 0, padding: 0, "list-style": "none", display: "grid", gap: "var(--ds-space-3)", "min-width": "240px" }}>
              <For each={notes}>{(n) => (
                <li style={{ display: "flex", gap: "var(--ds-space-2)", "align-items": "center" }}>
                  <Avatar name={n.who} size="sm" />
                  <Text as="span" size="sm" style={{ flex: 1 }}><strong>{n.who}</strong> {n.what}</Text>
                  <Text as="span" size="xs" color="muted">{n.when}</Text>
                </li>
              )}</For>
            </ul>
          </Popover>
          <Avatar name="Sam Rivera" size="sm" />
        </div>
      </header>
      <div style={{ padding: "var(--ds-space-6)" }}><Text color="muted">Last command: {last()}</Text></div>
      <CommandMenu open={open()} onOpenChange={setOpen} hotkey={false} items={[
        { id: "new", label: "New project", group: "Actions", icon: <Icon name="plus" size="sm" />, shortcut: "N", onSelect: run("New project") },
        { id: "inv", label: "Invite teammate", group: "Actions", icon: <Icon name="mail" size="sm" />, onSelect: run("Invite teammate") },
        { id: "set", label: "Open settings", group: "Navigate", icon: <Icon name="settings" size="sm" />, shortcut: ",", onSelect: run("Open settings") },
        { id: "bil", label: "Go to billing", group: "Navigate", icon: <Icon name="credit-card" size="sm" />, onSelect: run("Go to billing") },
      ]} />
    </div>
  );
}
