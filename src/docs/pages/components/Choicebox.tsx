import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Choicebox } from "../../../components/Choicebox";

const opts = [
  { value: "hobby", label: "Hobby", description: "For personal projects." },
  { value: "pro", label: "Pro", description: "For teams shipping to production." },
  { value: "ent", label: "Enterprise", description: "Contact sales.", disabled: true },
];

const props: PropRow[] = [
  ["options", "ChoiceboxOption[]", "required", "Items with value, label, description and disabled."],
  ["label", "JSX.Element", "-", "Group label and accessible name."],
  ["value / defaultValue", "string[]", "[]", "Selected values; single mode holds at most one."],
  ["multiple", "boolean", "false", "Checkbox behavior instead of radio."],
  ["disabled", "boolean", "false", "Disables every card."],
  ["name", "string", "generated", "Form field name."],
  ["class", "string", "-", "Extra class names."],
  ["onChange", "(value: string[]) => void", "-", "Called when the selection changes."],
];

export default function ChoiceboxPage() {
  const [v, setV] = createSignal<string[]>(["pro"]);
  return (
    <PageShell title="Choicebox" section="Components" description="Options as large selectable cards with a title and description, for choices that need explaining.">
      <Example align="stretch" code={`const [v, setV] = createSignal(["pro"]);

<Choicebox label="Plan" options={opts} value={v()} onChange={setV} />`}>
        <Choicebox label="Plan" options={opts} value={v()} onChange={setV} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Choicebox } from "@neaguio/design-system";

const opts = [
  { value: "hobby", label: "Hobby", description: "For personal projects." },
  { value: "pro", label: "Pro", description: "For teams." },
];

<Choicebox label="Plan" options={opts} defaultValue={["pro"]} />`} />
      </Section>

      <Section title="Multiple choice" description={<>Set <code>multiple</code> to let people pick more than one card.</>}>
        <Example align="stretch" code={`<Choicebox
  multiple
  label="Add-ons"
  defaultValue={["a"]}
  options={[
    { value: "a", label: "Analytics" },
    { value: "b", label: "Backups", description: "Daily snapshots." },
  ]}
/>`}>
          <Choicebox multiple label="Add-ons" defaultValue={["a"]}
            options={[{ value: "a", label: "Analytics" }, { value: "b", label: "Backups", description: "Daily snapshots." }]} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep descriptions to one short line.", "Use it for a few high-impact choices such as plans."]}
          dont={["Mix single and multiple choice in one group.", "Use it for long lists; use Select or Combobox."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Each card wraps a native radio or checkbox, so the entire card is the click target.</li>
          <li>Group uses <code>radiogroup</code> or <code>group</code> labelled by the label.</li>
          <li>Selection is conveyed by state and border, not color alone; the focus ring surrounds the card.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
