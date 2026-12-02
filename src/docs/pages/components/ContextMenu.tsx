import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ContextMenu } from "../../../components/ContextMenu";
import type { MenuEntry } from "../../../components/Menu";

const props: PropRow[] = [
  ["children", "JSX.Element", "-", "The trigger area that responds to right-click."],
  ["items", "MenuEntry[]", "-", "Items, separators and groups; same shape as Menu."],
  ["disabled", "boolean", "false", "Lets the native browser menu show instead."],
  ["triggerClass", "string", "-", "Replaces the default dashed trigger-area styling."],
];

const items: MenuEntry[] = [
  { label: "Back", shortcut: "Alt+Left" },
  { label: "Reload", shortcut: "Ctrl+R" },
  { type: "separator" },
  { type: "group", label: "Page", items: [{ label: "Save as...", shortcut: "Ctrl+S" }, { label: "Print", disabled: true }] },
  { type: "separator" },
  { label: "Delete", danger: true },
];

export default function ContextMenuPage() {
  return (
    <PageShell title="Context menu" section="Components" description="A list of actions shown when the user right-clicks (or long-presses) an area; it shares its entries and styling with Menu.">
      <Example minHeight={320} code={`<ContextMenu items={items}>Right click here</ContextMenu>`}>
        <ContextMenu items={items}>Right click here</ContextMenu>
      </Example>

      <Section title="Usage">
        <Code code={`import { ContextMenu, type MenuEntry } from "@mihai-ufy/design-system";

const items: MenuEntry[] = [
  { label: "Back", shortcut: "Alt+Left" },
  { type: "separator" },
  { type: "group", label: "Page", items: [{ label: "Print", disabled: true }] },
  { label: "Delete", danger: true },
];

<ContextMenu items={items}>Right click here</ContextMenu>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for secondary shortcuts on rows, cards or canvases.", "Keep every action reachable another way, e.g. a Menu button."]}
          dont={["Hide primary or destructive-only actions behind right-click."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The menu uses <code>role="menu"</code> with <code>menuitem</code> children.</li>
          <li>Arrow keys move focus, Enter or Space selects, Escape closes and restores focus.</li>
          <li>Disabled items are skipped by keyboard navigation.</li>
          <li>Keyboard users cannot right-click; provide an equivalent such as a Menu trigger.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
