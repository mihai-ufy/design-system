import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Select } from "../../../components/Select";
import "./Select.css";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
];

const props: PropRow[] = [
  ["options", "SelectOption[]", "required", "Items as { value, label, disabled? }."],
  ["label", "JSX.Element", "-", "Visible label above the trigger."],
  ["description", "JSX.Element", "-", "Helper text below the trigger."],
  ["error", "JSX.Element", "-", "Error message; also marks the field invalid."],
  ["placeholder", "string", "\"Select...\"", "Shown when nothing is selected."],
  ["value / defaultValue", "string", "-", "Controlled / initial selected value."],
  ["size", "\"sm\" | \"md\" | \"lg\"", "\"md\"", "Trigger size."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["name", "string", "-", "Form field name (hidden native select)."],
  ["onChange", "(value: string | null) => void", "-", "Called when the selection changes."],
  ["class", "string", "-", "Class for the root element."],
];

const data = `const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
];`;

export default function SelectPage() {
  const [v, setV] = createSignal<string | null>(null);
  return (
    <PageShell title="Select" section="Components" description="Lets people choose one option from a list that opens on demand, with full keyboard navigation, typeahead and screen reader support.">
      <Example minHeight={260} class="sel__row" code={`<Select label="Fruit" options={fruits} placeholder="Choose a fruit" />`}>
        <Select label="Fruit" options={fruits} placeholder="Choose a fruit" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Select } from "@neaguio/design-system";

${data}

<Select label="Fruit" options={fruits} onChange={(value) => …} />`} />
      </Section>

      <Section title="Sizes" description={<>Use <code>size</code> to match the density of the form.</>}>
        <Example class="sel__row" code={`<Select size="sm" label="Small" options={fruits} defaultValue="apple" />
<Select size="md" label="Medium" options={fruits} defaultValue="banana" />
<Select size="lg" label="Large" options={fruits} defaultValue="cherry" />`}>
          <Select size="sm" label="Small" options={fruits} defaultValue="apple" />
          <Select size="md" label="Medium" options={fruits} defaultValue="banana" />
          <Select size="lg" label="Large" options={fruits} defaultValue="cherry" />
        </Example>
      </Section>

      <Section title="States" description="Add helper text, an error message or disable the control.">
        <Example class="sel__row" code={`<Select label="With description" description="Pick your favorite." options={fruits} />
<Select label="Disabled" options={fruits} disabled defaultValue="apple" />
<Select label="Error" error="A fruit is required." options={fruits} />`}>
          <Select label="With description" description="Pick your favorite." options={fruits} />
          <Select label="Disabled" options={fruits} disabled defaultValue="apple" />
          <Select label="Error" error="A fruit is required." options={fruits} />
        </Example>
      </Section>

      <Section title="Controlled" description={<>Read the selection through <code>onChange</code>.</>}>
        <Example class="sel__row" code={`const [value, setValue] = createSignal<string | null>(null);

<Select label="Fruit" options={fruits} onChange={setValue} />
<span>Selected: {value() ?? "none"}</span>`}>
          <Select label="Fruit" options={fruits} onChange={setV} />
          <span>Selected: <code>{v() ?? "none"}</code></span>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Use for 5 or more options, or when space is tight.",
            "Always provide a label and a clear placeholder.",
            "Order options logically, such as alphabetical or by frequency.",
          ]}
          dont={[
            "Use for 2 to 4 options that fit as radios or tabs.",
            "Hide critical actions inside a select.",
            "Use long labels that truncate.",
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Trigger exposes a listbox popup; the label is associated automatically.</li>
          <li>Arrow keys move, Enter or Space selects, Escape closes, letters jump to a match.</li>
          <li>Error and description text are linked via <code>aria-describedby</code>.</li>
          <li>Focus is shown with a visible ring; disabled items are skipped.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Built on Kobalte.">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
