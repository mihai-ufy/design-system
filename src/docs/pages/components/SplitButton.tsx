import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { SplitButton } from "../../../../packages/core/src/components/SplitButton";
import type { MenuEntry } from "../../../../packages/core/src/components/Menu";

const items: MenuEntry[] = [{ label: "Publish and share" }, { label: "Schedule…" }, { type: "separator" }, { label: "Save as draft" }];

const itemsCode = `const items: MenuEntry[] = [
  { label: "Publish and share" },
  { label: "Schedule…" },
  { type: "separator" },
  { label: "Save as draft" },
];`;

const props: PropRow[] = [
  ["items", "MenuEntry[]", "-", "Required. Dropdown entries, same shape as Menu items. Non-arrays read as no items; unusable entries drop out."],
  ["menuLabel", "string", '"More actions"', "Accessible name of the dropdown toggle, which also names the menu it opens. A blank one reads as the default."],
  ["children", "JSX.Element", "-", "Label of the main button."],
  ["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Button style, shared by both halves. Any other value reads as \"primary\"."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Button size, shared by both halves. Any other value reads as \"md\"."],
  ["disabled", "boolean", "false", "Disables the main button and the toggle together. Only boolean true disables; the toggle also disables itself when no item is selectable."],
  ["loading", "boolean", "false", "Shows a spinner and aria-busy on the main button, which ignores presses."],
  ["prefix", "JSX.Element", "-", "Content before the main button's label."],
  ["fullWidth", "boolean", "false", "Stretches the wrapper to the container; the main button takes what the toggle leaves."],
  ["class", "string", "-", "Extra class on the wrapper around both halves."],
  ["style", "JSX.CSSProperties | string", "-", "Inline style on the main button, not the wrapper."],
  ["...ButtonProps", "ButtonProps", "-", "Other Button props except shape and suffix (onClick, type, aria-*…) go to the main button."],
];

export default function SplitButtonPage() {
  return (
    <PageShell title="Split button" section="Components" description="Pairs a primary action with a dropdown of related alternatives.">
      <Example minHeight={260} code={`${itemsCode}

<SplitButton items={items}>Publish</SplitButton>`}>
        <SplitButton items={items}>Publish</SplitButton>
      </Example>

      <Section title="Usage">
        <Code code={`import { SplitButton } from "@neaguio/design-system";

<SplitButton items={[{ label: "Save as draft" }, { label: "Schedule…" }]} onClick={publish}>Publish</SplitButton>`} />
      </Section>

      <Section title="Variants" description="Both halves share the Button variant.">
        <Example minHeight={260} code={`<SplitButton items={items}>Publish</SplitButton>
<SplitButton variant="secondary" items={items}>Publish</SplitButton>
<SplitButton variant="ghost" items={items}>Publish</SplitButton>
<SplitButton variant="danger" items={items}>Delete</SplitButton>`}>
          <SplitButton items={items}>Publish</SplitButton>
          <SplitButton variant="secondary" items={items}>Publish</SplitButton>
          <SplitButton variant="ghost" items={items}>Publish</SplitButton>
          <SplitButton variant="danger" items={items}>Delete</SplitButton>
        </Example>
      </Section>

      <Section title="Full width" description="The wrapper stretches to the container and the main button takes the space the toggle leaves.">
        <Example code={`<SplitButton fullWidth items={items}>Publish</SplitButton>`}>
          <SplitButton fullWidth items={items}>Publish</SplitButton>
        </Example>
      </Section>

      <Section title="Long words" description="A main-button label that does not fit wraps inside the button instead of pushing the toggle past the container.">
        <Example code={`<SplitButton items={items}>Publish the quarterly report</SplitButton>`}>
          <SplitButton items={items}>Publish the quarterly report to everyone</SplitButton>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example minHeight={260} code={`<SplitButton size="sm" items={items}>Small</SplitButton>
<SplitButton size="md" items={items}>Medium</SplitButton>
<SplitButton size="lg" items={items}>Large</SplitButton>`}>
          <SplitButton size="sm" items={items}>Small</SplitButton>
          <SplitButton size="md" items={items}>Medium</SplitButton>
          <SplitButton size="lg" items={items}>Large</SplitButton>
        </Example>
      </Section>

      <Section title="Narrow host" description="In a 160px host the main button gives up width and breaks a long unbreakable label inside; the toggle stays inside the host.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <SplitButton fullWidth items={items}>PublishUnbreakableQuarterlyReport</SplitButton>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <SplitButton fullWidth items={items}>PublishUnbreakableQuarterlyReport</SplitButton>
          </div>
        </Example>
      </Section>

      <Section title="Disabled" description="Disables the main action and the toggle together.">
        <Example code={`<SplitButton disabled items={items}>Disabled</SplitButton>`}>
          <SplitButton disabled items={items}>Disabled</SplitButton>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Make the most common action the main button."]}
          dont={["Put unrelated actions in the dropdown.", "Use it with only one alternative; use two buttons."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Two separate buttons: the main action and a menu toggle labelled by <code>menuLabel</code> (default "More actions"), which also names the menu.</li>
          <li>Enter, Space or ArrowDown on the toggle opens the menu on its first item, ArrowUp on its last. In the menu, the arrow keys, Home and End move between items, Enter or Space selects, and Escape closes it; focus returns to the toggle.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
