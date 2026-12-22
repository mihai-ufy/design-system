import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Combobox } from "../../../../packages/core/src/components/Combobox";
import { MultiSelect } from "../../../../packages/core/src/components/MultiSelect";
import "./Combobox.css";

const fruits = ["Apple", "Banana", "Cherry", "Grape", "Mango", "Orange", "Peach"].map((f) => ({ value: f.toLowerCase(), label: f }));

const props: PropRow[] = [
  ["options", "ComboboxOption[]", "required", "Items with value, label and optional disabled."],
  ["label", "string", "required", "Visible label and accessible name."],
  ["value / defaultValue", "string | null", "null", "Controlled / initial selection."],
  ["placeholder", "string", "-", "Shown when nothing is typed or selected."],
  ["hint / error", "string", "-", "Helper text; error marks the field invalid."],
  ["filter", "(option, query) => boolean", "substring", "Custom matching."],
  ["allowCustomValue", "boolean", "false", "Free-solo (Autocomplete): typed text that matches no option is accepted as the value on Enter or blur."],
  ["disabled / name", "boolean / string", "-", "Disable; hidden input name for forms."],
  ["onChange", "(value: string | null) => void", "-", "Called when an option is chosen."],
  ["class / style", "string / JSX.CSSProperties | string", "-", "Class and inline style on the root wrapper."],
];

const optionsSnippet = `const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  …
];`;

export default function ComboboxPage() {
  const [v, setV] = createSignal<string | null>(null);
  return (
    <PageShell title="Combobox" section="Components" description="A Select you can type into; use it when the list is long enough that filtering beats scrolling.">
      <Example minHeight={380} class="comboboxp__demo" code={`const [v, setV] = createSignal<string | null>(null);

<Combobox
  label="Fruit"
  placeholder="Search fruit..."
  options={fruits}
  value={v()}
  onChange={setV}
  hint={\`Selected: \${v() ?? "none"}\`}
/>`}>
        <Combobox label="Fruit" placeholder="Search fruit..." options={fruits} value={v()} onChange={setV} hint={`Selected: ${v() ?? "none"}`} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Combobox } from "@neaguio/design-system";

${optionsSnippet}

<Combobox label="Fruit" options={fruits} onChange={(value) => …} />`} />
      </Section>

      <Section title="Error and disabled" description={<>Use <code>error</code> to mark the field invalid and <code>disabled</code> to lock it.</>}>
        <Example minHeight={380} class="comboboxp__demo" code={`<Combobox label="Required" options={fruits} error="Pick a fruit." />
<Combobox label="Locked" options={fruits} disabled defaultValue="mango" />`}>
          <Combobox label="Required" options={fruits} error="Pick a fruit." />
          <Combobox label="Locked" options={fruits} disabled defaultValue="mango" />
        </Example>
      </Section>

      <Section title="Free-solo (Autocomplete)" description="With allowCustomValue, text that matches no option is accepted as the value itself when you press Enter or leave the field, instead of being discarded. Text that spells an option's label is stored as that option's value.">
        <Example minHeight={380} class="comboboxp__demo" code={`<Combobox label="Fruit" placeholder="Search fruit, or type your own..." options={fruits} allowCustomValue onChange={(value) => …} />`}>
          <Combobox label="Fruit" placeholder="Search fruit, or type your own..." options={fruits} allowCustomValue onChange={(value) => console.log(value)} />
        </Example>
      </Section>

      <Section title="Long labels" description="An unbreakable label breaks inside the listbox, and a chip is capped at the control's width, so neither overflows a narrow screen.">
        <Example minHeight={380} class="comboboxp__demo" code={`<Combobox label="Term" options={[{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }]} />
<MultiSelect label="Terms" options={[{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }]} defaultValue={["long"]} />`}>
          <Combobox label="Term" options={[{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }]} />
          <MultiSelect label="Terms" options={[{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }]} defaultValue={["long"]} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="The control and listbox give up width first: in a 160px host the input shrinks and the list stays inside the host instead of pushing the page sideways.">
        <Example minHeight={380} class="comboboxp__demo" code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Combobox label="Term" options={[{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }]} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}><Combobox label="Term" options={[{ value: "long", label: "Supercalifragilisticexpialidociouspneumonoultramicroscopicsilicavolcanoconiosis" }]} /></div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for lists of roughly ten or more items.", "Show a clear empty state (\"No results\" is built in)."]}
          dont={["Accept free text without allowCustomValue; the value must be one of the options.", "Use it for short lists; use Select or Radio."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Follows the ARIA 1.2 combobox pattern: <code>role="combobox"</code>, <code>aria-expanded</code>, <code>aria-activedescendant</code> and a <code>listbox</code>.</li>
          <li>Arrow keys move, Enter selects, Escape closes; focus stays in the input.</li>
          <li>Selected options are marked with <code>aria-selected</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
