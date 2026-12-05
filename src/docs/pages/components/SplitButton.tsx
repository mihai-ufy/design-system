import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { SplitButton } from "../../../components/SplitButton";
import type { MenuEntry } from "../../../components/Menu";

const items: MenuEntry[] = [{ label: "Publish and share" }, { label: "Schedule…" }, { type: "separator" }, { label: "Save as draft" }];

const itemsCode = `const items: MenuEntry[] = [
  { label: "Publish and share" },
  { label: "Schedule…" },
  { type: "separator" },
  { label: "Save as draft" },
];`;

const props: PropRow[] = [
  ["items", "MenuEntry[]", "-", "Required. Dropdown entries, same shape as Menu items."],
  ["menuLabel", "string", '"More actions"', "Accessible name of the dropdown toggle."],
  ["children", "JSX.Element", "-", "Label of the main button."],
  ["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Button style, shared by both halves."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Button size, shared by both halves."],
  ["disabled", "boolean", "false", "Disables the main button and the toggle."],
  ["...ButtonProps", "ButtonProps", "-", "Other Button props (onClick, loading, prefix…) apply to the main button."],
];

export default function SplitButtonPage() {
  return (
    <PageShell title="Split button" section="Components" description="Pairs a primary action with a dropdown of related alternatives.">
      <Example minHeight={260} code={`${itemsCode}

<SplitButton items={items} onClick={publish}>Publish</SplitButton>`}>
        <SplitButton items={items}>Publish</SplitButton>
      </Example>

      <Section title="Usage">
        <Code code={`import { SplitButton } from "@neaguio/design-system";

<SplitButton items={[{ label: "Save as draft" }]} onClick={publish}>Publish</SplitButton>`} />
      </Section>

      <Section title="Variants" description="Both halves share the Button variant.">
        <Example minHeight={260} code={`<SplitButton items={items}>Publish</SplitButton>
<SplitButton variant="secondary" items={items}>Publish</SplitButton>`}>
          <SplitButton items={items}>Publish</SplitButton>
          <SplitButton variant="secondary" items={items}>Publish</SplitButton>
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
          <li>Two separate buttons: the main action and a menu toggle labelled by <code>menuLabel</code>.</li>
          <li>The menu supports arrow keys, Enter and Escape and returns focus to the toggle.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
