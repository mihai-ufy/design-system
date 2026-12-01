import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { CommandMenu } from "../../../components/CommandMenu";
import { Button } from "../../../components/Button";
import { createSignal } from "solid-js";
import "./CommandMenu.css";

const props = [
  ['items', 'CommandItem[]', 'required', '{ id, label, group?, shortcut?, icon?, keywords?, onSelect? }'],
  ['open / defaultOpen', 'boolean', '-', 'Controlled / initial open state.'],
  ['onOpenChange', '(open: boolean) => void', '-', 'Open state callback.'],
  ['placeholder', 'string', '\'Type a command or search...\'', 'Input placeholder.'],
  ['hotkey', 'boolean', 'true', 'Toggle with Cmd/Ctrl+K.'],
  ['emptyText', 'string', '\'No results found.\'', 'Shown when nothing matches.'],
];

export default function CommandMenuPage() {
  const [open, setOpen] = createSignal(false);
  const [last, setLast] = createSignal("none");
  const run = (label: string) => () => setLast(label);
  const items = [
    { id: "home", label: "Go to Home", group: "Navigation", shortcut: "G H", keywords: "start", onSelect: run("Go to Home") },
    { id: "docs", label: "Open documentation", group: "Navigation", shortcut: "G D", onSelect: run("Open documentation") },
    { id: "new", label: "Create project", group: "Actions", keywords: "add", onSelect: run("Create project") },
    { id: "invite", label: "Invite teammate", group: "Actions", onSelect: run("Invite teammate") },
  ];
  return (
    <PageShell title="Command menu" section="Components">
      <div class="cmd">
        <p>CommandMenu is a searchable palette for jumping to pages and running actions from the keyboard. Press Cmd/Ctrl+K anywhere in these docs to search pages, or use the button to try this example.</p>
        <h2>Example</h2>
        <div class="cmd__row">
          <Button variant="secondary" onClick={() => setOpen(true)}>Open command menu</Button>
          <span>Last run: {last()}</span>
          <CommandMenu open={open()} onOpenChange={setOpen} items={items} hotkey={false} />
        </div>
        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do label commands with verbs and group related ones.</li>
          <li>Do show shortcuts for frequent commands.</li>
          <li>Don't hide features that are reachable only from the menu.</li>
          <li>Don't register more than one CommandMenu with the hotkey on a page.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The input is a <code>combobox</code> controlling a <code>listbox</code>; the highlighted option is exposed with <code>aria-activedescendant</code>.</li>
          <li>Arrow keys move, Enter runs, Escape closes; focus is trapped and restored.</li>
          <li>Empty state is announced via <code>role="status"</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
