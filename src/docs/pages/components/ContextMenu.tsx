import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ContextMenu } from "../../../../packages/core/src/components/ContextMenu";
import type { MenuEntry } from "../../../../packages/core/src/components/Menu";

const props: PropRow[] = [
  ["children", "JSX.Element", "required", "Content of the trigger area; a right-click on it, or a touch or pen press held for 700 ms, opens the menu at that point."],
  ["items", "MenuEntry[]", "required", "Items, separators and groups; same shape as Menu (label, onSelect, disabled, danger, shortcut, icon, href). Non-arrays read as no items and unusable entries drop out; with nothing selectable the browser's menu shows instead."],
  ["disabled", "boolean", "false", "Lets the native browser menu show instead; a long press does nothing. Only boolean true disables."],
  ["triggerClass", "string", "-", "Replaces the default dashed trigger-area class and its styles. The area keeps data-expanded while open and data-disabled."],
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

      <Section title="Narrow host" description="In a 160px host the trigger gives up width first: its long unbreakable word breaks inside the dashed box, and a long menu label breaks inside the menu instead of pushing the page sideways.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <ContextMenu items={items}>RightClickUnbreakableLongWord</ContextMenu>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <ContextMenu items={items}>RightClickUnbreakableLongWord</ContextMenu>
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import { ContextMenu, type MenuEntry } from "@neaguio/design-system";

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
          <li>The menu uses <code>role="menu"</code> with <code>menuitem</code> children and is named by the trigger area's text.</li>
          <li>Opening focuses the menu: ArrowDown and ArrowUp reach the first and last item and wrap, Home and End jump, typing jumps to a matching item, Enter or Space selects, Escape closes.</li>
          <li>Disabled items are skipped by keyboard navigation and can't be selected.</li>
          <li>Keyboard users cannot right-click; provide an equivalent such as a Menu trigger.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
