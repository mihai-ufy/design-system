import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { CommandMenu } from "../../../../packages/core/src/components/CommandMenu";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["items", "CommandItem[]", "required", "Commands in display order; typing filters them by label and keywords (case-insensitive). Entries without a usable id or a non-blank label, and duplicate ids (first wins), draw nothing; a non-array reads as no commands."],
  ["open", "boolean", "-", "Open state; setting it makes the menu controlled."],
  ["defaultOpen", "boolean", "false", "Initial open state when uncontrolled."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called with the new state on Cmd/Ctrl+K, Escape, a press outside or running a command, also when controlled."],
  ["placeholder", "string", '"Type a command or search..."', "Input placeholder; a blank or non-string one reads as the default."],
  ["hotkey", "boolean", "true", "Toggle with Cmd/Ctrl+K anywhere on the page. Read once, when the menu is created."],
  ["emptyText", "string", '"No results found."', "Shown when nothing matches; a blank or non-string one reads as the default."],
];
const itemProps: PropRow[] = [
  ["id", "string", "required", "Unique among the items; the option's element id is ds-cmd-<id>."],
  ["label", "string", "required", "Option text; searched."],
  ["group", "string", "-", "Heading shown above each run of consecutive items with the same group. Items are not reordered, so keep a group's items together."],
  ["shortcut", "string", "-", "Hint shown on the right; display only, the menu does not bind it."],
  ["icon", "JSX.Element", "-", "Leading icon, hidden from screen readers."],
  ["keywords", "string", "-", "Extra search terms, matched like the label."],
  ["onSelect", "() => void", "-", "Runs on Enter or a click, after the menu has closed."],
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
    { id: "sync", label: "Sync averylongunbreakableprojectnamehere", group: "Actions", shortcut: "Ctrl+Shift+P", onSelect: run("Sync") },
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
        <Code code={`import { CommandMenu } from "@neaguio/design-system";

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
          <li>The dialog is labelled "Command menu" and the input "Search commands" (fixed English labels).</li>
          <li>Up and Down arrows move the highlight and wrap around, Enter runs it, Escape closes; focus is trapped and restored.</li>
          <li>Empty state is announced via <code>role="status"</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="CommandMenu">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="CommandItem" description="Fields of an entry in items.">
          <PropsTable rows={itemProps} label="Item props" />
        </SubSection>
      </Section>
    </PageShell>
  );
}
