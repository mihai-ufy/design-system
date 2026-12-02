import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { CommandMenu } from "../../../components/CommandMenu";
import { Button } from "../../../components/Button";

const props: PropRow[] = [
  ["items", "CommandItem[]", "required", "{ id, label, group?, shortcut?, icon?, keywords?, onSelect? }"],
  ["open / defaultOpen", "boolean", "-", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Open state callback."],
  ["placeholder", "string", "'Type a command or search...'", "Input placeholder."],
  ["hotkey", "boolean", "true", "Toggle with Cmd/Ctrl+K."],
  ["emptyText", "string", "'No results found.'", "Shown when nothing matches."],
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
    <PageShell title="Command menu" section="Components" description="A searchable palette for jumping to pages and running actions from the keyboard; press Cmd/Ctrl+K anywhere in these docs.">
      <Example code={`const [open, setOpen] = createSignal(false);

<Button variant="secondary" onClick={() => setOpen(true)}>Open command menu</Button>
<CommandMenu open={open()} onOpenChange={setOpen} items={items} hotkey={false} />`}>
        <Button variant="secondary" onClick={() => setOpen(true)}>Open command menu</Button>
        <span>Last run: {last()}</span>
        <CommandMenu open={open()} onOpenChange={setOpen} items={items} hotkey={false} />
      </Example>

      <Section title="Usage">
        <Code code={`import { CommandMenu } from "@mihai-ufy/design-system";

const items = [
  { id: "home", label: "Go to Home", group: "Navigation", shortcut: "G H", onSelect: () => … },
  { id: "new", label: "Create project", group: "Actions", keywords: "add", onSelect: () => … },
];

<CommandMenu items={items} />`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Label commands with verbs and group related ones.", "Show shortcuts for frequent commands."]}
          dont={["Hide features that are reachable only from the menu.", "Register more than one CommandMenu with the hotkey on a page."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The input is a <code>combobox</code> controlling a <code>listbox</code>; the highlighted option is exposed with <code>aria-activedescendant</code>.</li>
          <li>Arrow keys move, Enter runs, Escape closes; focus is trapped and restored.</li>
          <li>Empty state is announced via <code>role="status"</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
