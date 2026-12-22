import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Select } from "../../../../packages/core/src/components/Select";
import "./Select.css";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
];

const props: PropRow[] = [
  ["options", "SelectOption[]", "required", "Items as { value, label, disabled? }; disabled ones can't be picked. Entries without a usable value or a non-blank label, and duplicate values (first wins), draw nothing."],
  ["label", "JSX.Element", "-", "Visible label above the trigger; also names the trigger and the list."],
  ["description", "JSX.Element", "-", "Helper text below the trigger."],
  ["error", "JSX.Element", "-", "Error message below the trigger; also gives the field its invalid style."],
  ["placeholder", "string", "\"Select...\"", "Shown when nothing is selected; a blank one reads as the default."],
  ["value / defaultValue", "string", "-", "Controlled / initial selected value."],
  ["size", "\"sm\" | \"md\" | \"lg\"", "\"md\"", "Trigger size; any other value reads as \"md\"."],
  ["disabled", "boolean", "false", "Prevents interaction; the value is not submitted with the form. Only boolean true disables."],
  ["name", "string", "-", "Form field name (hidden native select)."],
  ["onChange", "(value: string | null) => void", "-", "Called with the picked value, or null when the selected option is picked again; also on autofill and form reset."],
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

      <Section title="Narrow hosts" description="A long selected value ellipsizes in the trigger and a long option label breaks inside the listbox, so a 200px host keeps the chevron and the check inside.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Select label="Fruit" options={[{ value: "long", label: "averylongunbreakablewordthatmustbreak" }, ...fruits]} defaultValue="long" />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Select label="Fruit" options={[{ value: "long", label: "averylongunbreakablewordthatmustbreak" }, ...fruits]} defaultValue="long" />
          </div>
        </Example>
      </Section>

      <Section title="Reading the value" description={<><code>onChange</code> gets the picked value, or <code>null</code> when the selected option is picked again, which clears it.</>}>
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
            "Use long option labels.",
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Trigger exposes a listbox popup; the label names both, and the trigger also reads the current value.</li>
          <li>On the closed trigger, Up/Down, Enter or Space open the list; Left/Right and letters change the value without opening it.</li>
          <li>In the list, arrows, Home/End and PageUp/PageDown move, letters jump to a match, Enter or Space selects; Escape or Tab closes it and focus returns to the trigger.</li>
          <li>Error and description text are linked via <code>aria-describedby</code>.</li>
          <li>The trigger shows a focus ring and the focused option is highlighted; disabled options are skipped.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
