import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Menu, type MenuEntry } from "../../../../packages/core/src/components/Menu";

const basic: MenuEntry[] = [
  { label: "Profile" },
  { label: "Settings", shortcut: "Ctrl+," },
  { label: "Billing" },
  { type: "separator" },
  { label: "Sign out" },
];
const rich: MenuEntry[] = [
  { type: "group", label: "Project", items: [
    { label: "Rename", shortcut: "F2" },
    { label: "Duplicate", shortcut: "Ctrl+D" },
    { label: "Archive", disabled: true },
  ] },
  { type: "separator" },
  { label: "Delete project", danger: true },
];

const props: PropRow[] = [
  ["trigger", "JSX.Element", "-", "Required. Content of the trigger button: text or an icon, not a Button or another control (it would end up inside a button)."],
  ["items", "MenuEntry[]", "-", "Required. Items, separators and groups (see below)."],
  ["placement", '"bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | …', '"bottom-start"', "Panel placement; also right-start, left-start and the logical start-start / end-start. Start and end follow the text direction. An unknown placement reads as \"bottom-start\"."],
  ["disabled", "boolean", "false", "Disables the trigger button (native disabled, out of the Tab order), so the menu can't open. Only boolean `true` counts, and a menu with no selectable item disables its trigger itself."],
  ["triggerVariant", '"primary" | "secondary" | "ghost" | "danger"', '"secondary"', "Button variant of the trigger; an unknown variant reads as \"secondary\"."],
  ["triggerSize", '"sm" | "md" | "lg"', '"md"', "Button size of the trigger; an unknown size reads as \"md\"."],
  ["triggerShape", '"square" | "pill" | "circle"', '"square"', "Button shape of the trigger; circle for an icon-only trigger. An unknown shape reads as \"square\"."],
  ["triggerClass", "string", "-", "Replaces the trigger classes entirely, ds-menu__trigger included (overrides triggerVariant / triggerSize / triggerShape). A blank one reads as the generated classes. There is no class prop."],
  ["aria-label", "string", "-", "Names the trigger, and so the menu, which is labelled by its trigger. Give one to an icon-only trigger."],
];
const itemProps: PropRow[] = [
  ["label", "JSX.Element", "-", "Required. Item text; typing its first letters jumps to it."],
  ["onSelect", "() => void", "-", "Called on click, Enter or Space; then the menu closes and focus returns to the trigger, unless onSelect moved it (into a dialog it opened, say)."],
  ["disabled", "boolean", "false", "Dimmed and aria-disabled: the arrow keys and typeahead skip it and it can't be selected."],
  ["danger", "boolean", "false", "Danger text color, for destructive actions."],
  ["shortcut", "string", "-", "Hint in a <kbd> at the item's end; it binds no key."],
  ["icon", "JSX.Element", "-", "Shown before the label, hidden from screen readers."],
  ["href", "string", "-", "Renders the item as a link (<a href>)."],
];

export default function MenuPage() {
  return (
    <PageShell title="Menu" section="Components" description="A floating list of actions opened from a button, with keyboard and screen reader support built in.">
      <Example minHeight={300} code={`const items: MenuEntry[] = [
  { label: "Profile" },
  { label: "Settings", shortcut: "Ctrl+," },
  { label: "Billing" },
  { type: "separator" },
  { label: "Sign out" },
];

<Menu trigger="Account" items={items} />`}>
        <Menu trigger="Account" items={basic} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Menu, type MenuEntry } from "@neaguio/design-system";

const items: MenuEntry[] = [
  { label: "Profile" },
  { label: "Settings", shortcut: "Ctrl+," },
  { type: "separator" },
  { label: "Sign out" },
];

<Menu trigger="Account" items={items} />`} />
      </Section>

      <Section title="Groups, shortcuts and danger" description="Group related actions and put destructive ones last behind a separator.">
        <Example minHeight={300} code={`const items: MenuEntry[] = [
  { type: "group", label: "Project", items: [
    { label: "Rename", shortcut: "F2" },
    { label: "Duplicate", shortcut: "Ctrl+D" },
    { label: "Archive", disabled: true },
  ] },
  { type: "separator" },
  { label: "Delete project", danger: true },
];

<Menu trigger="Project actions" items={items} />`}>
          <Menu trigger="Project actions" items={rich} />
        </Example>
      </Section>

      <Section title="Placement" description="The panel flips automatically when there is no room.">
        <Example minHeight={300} code={`<Menu trigger="Bottom start" items={items} />
<Menu trigger="Bottom end" placement="bottom-end" items={items} />
<Menu trigger="Top" placement="top" items={items} />`}>
          <Menu trigger="Bottom start" items={basic} />
          <Menu trigger="Bottom end" placement="bottom-end" items={basic} />
          <Menu trigger="Top" placement="top" items={basic} />
        </Example>
      </Section>

      <Section title="Long labels and shortcuts" description="A label breaks instead of pushing the shortcut out, and the panel caps at the viewport, so a long entry stays reachable in a narrow host.">
        <Example minHeight={300} code={`<div style={{ width: "320px", "max-width": "100%" }}>
  <Menu trigger="Long entries" items={[
    { label: "Supercalifragilisticexpialidocious", shortcut: "Ctrl+Shift+Alt+P" },
    { label: "A very long label that keeps going and going", shortcut: "⌘⇧⌥⌘" },
  ]} />
</div>`}>
          <div style={{ width: "320px", "max-width": "100%" }}>
            <Menu trigger="Long entries" items={[
              { label: "Supercalifragilisticexpialidocious", shortcut: "Ctrl+Shift+Alt+P" },
              { label: "A very long label that keeps going and going", shortcut: "⌘⇧⌥⌘" },
            ]} />
          </div>
        </Example>
      </Section>

      <Section title="Trigger style" description={<>Style the trigger like any Button with <code>triggerVariant</code>, <code>triggerSize</code> and <code>triggerShape</code>; an icon-only trigger needs an <code>aria-label</code>.</>}>
        <Example minHeight={300} code={`<Menu trigger="⋯" aria-label="Row actions" triggerVariant="ghost" triggerShape="circle" items={items} />`}>
          <Menu trigger="⋯" aria-label="Row actions" triggerVariant="ghost" triggerShape="circle" items={basic} />
        </Example>
      </Section>

      <Section title="Disabled">
        <Example code={`<Menu trigger="Disabled" items={items} disabled />`}>
          <Menu trigger="Disabled" items={basic} disabled />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use verbs for labels and group related actions.", "Put destructive actions last, behind a separator."]}
          dont={["Nest menus deeply or hide the only path to a primary action.", "Use a menu for navigation between pages."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger exposes <code>aria-haspopup</code> and <code>aria-expanded</code>; the panel has role <code>menu</code> and is labelled by the trigger.</li>
          <li>Enter, Space or ArrowDown on the trigger open the menu at the first item, ArrowUp at the last. In the menu the arrow keys move focus and wrap, Home and End jump to the ends, typing jumps to a matching item and Tab stays put. Enter or Space selects; selecting or Escape closes the menu and returns focus to the trigger, and a press outside closes it.</li>
          <li>Icon-only triggers need an <code>aria-label</code>.</li>
          <li>Disabled items are dimmed and <code>aria-disabled</code>, skipped by the arrow keys and typeahead, and can't be selected; the open animation respects reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Menu">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="MenuEntry item" description={<>Fields of a regular entry in items; a separator is <code>{`{ type: "separator" }`}</code> and a group, named by its visible label, <code>{`{ type: "group", label, items }`}</code>.</>}>
          <PropsTable rows={itemProps} label="Item props" />
        </SubSection>
      </Section>
    </PageShell>
  );
}
