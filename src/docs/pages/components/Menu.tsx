import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Menu, type MenuEntry } from "../../../components/Menu";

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
  ["trigger", "JSX.Element", "-", "Content of the trigger button."],
  ["items", "MenuEntry[]", "-", "Items, separators and groups."],
  ["placement", '"bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | …', '"bottom-start"', "Panel placement; also right-start, left-start and the logical start-start / end-start."],
  ["disabled", "boolean", "false", "Disables the trigger."],
  ["triggerVariant", '"primary" | "secondary" | "ghost" | "danger"', '"secondary"', "Button variant of the trigger."],
  ["triggerSize", '"sm" | "md" | "lg"', '"md"', "Button size of the trigger."],
  ["triggerShape", '"square" | "pill" | "circle"', '"square"', "Button shape of the trigger; circle for an icon-only trigger."],
  ["triggerClass", "string", "-", "Replaces the trigger classes entirely (overrides triggerVariant / triggerSize / triggerShape)."],
  ["aria-label", "string", "-", "Accessible name for icon-only triggers."],
];
const itemProps: PropRow[] = [
  ["label", "JSX.Element", "-", "Item text."],
  ["onSelect", "() => void", "-", "Called on click or Enter."],
  ["disabled", "boolean", "false", "Not focusable or selectable."],
  ["danger", "boolean", "false", "Destructive styling."],
  ["shortcut", "string", "-", "Hint shown on the right."],
  ["icon", "JSX.Element", "-", "Leading icon."],
  ["href", "string", "-", "Renders the item as a link."],
];

export default function MenuPage() {
  return (
    <PageShell title="Menu" section="Components" description="A floating list of actions opened from a button, built on Kobalte's DropdownMenu so keyboard and screen reader behavior is handled for you.">
      <Example minHeight={300} code={`<Menu trigger="Account" items={items} />`}>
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
          <li>The trigger exposes <code>aria-haspopup</code> and <code>aria-expanded</code>; the panel has role <code>menu</code>.</li>
          <li>Arrow keys move focus, Enter or Space selects, Escape closes and returns focus to the trigger; typing jumps to a matching item.</li>
          <li>Icon-only triggers need an <code>aria-label</code>.</li>
          <li>Disabled items are skipped by selection and dimmed; the open animation respects reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Menu">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="MenuEntry item" description="Fields of a regular entry in items.">
          <PropsTable rows={itemProps} label="Item props" />
        </SubSection>
      </Section>
    </PageShell>
  );
}
