import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { NativeSelect } from "../../../../packages/core/src/components/NativeSelect";

const props: PropRow[] = [
  ["options", "(NativeSelectOption | NativeSelectGroup)[]", "-", "Options as { value, label, disabled? } or groups as { label, options, disabled? }. Entries without a usable value or a non-blank label are dropped; an empty or unusable list falls back to <option> children."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Control height and text size. An unknown value reads as \"md\"."],
  ["invalid", "boolean", "false", "Danger border and aria-invalid. Only boolean `true` counts."],
  ["placeholder", "string", "-", "Disabled empty first option shown until a value is chosen. A blank one draws no placeholder option."],
  ["defaultValue", "string", "-", "Initially selected value. An unknown value reads as the first option."],
  ["disabled", "boolean", "false", "Disables the control. Only boolean `true` counts."],
  ["fullWidth", "boolean", "true", "Fills the container's width; false sizes the select to its options (e.g. in a toolbar)."],
  ["class", "string", "-", "Extra class on the wrapper. A non-blank string only."],
  ["...rest", "select attributes", "-", "name, value, onChange, aria-label, style, etc. go to the native select. Blank or non-string `id`, `name` and aria names draw nothing; only boolean `true` counts for `required`."],
];

const fruit = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
];
const sort = [{ value: "new", label: "Newest" }, { value: "old", label: "Oldest" }];
const grouped = [
  { label: "Fruit", options: fruit },
  { label: "Vegetables", options: [{ value: "carrot", label: "Carrot" }, { value: "leek", label: "Leek" }] },
];

export default function NativeSelectPage() {
  return (
    <PageShell title="Native select" section="Components" description={<>A styled browser <code>&lt;select&gt;</code> that opens the platform picker, which is best on mobile and for long lists and works with forms and autofill.</>}>
      <Example code={`<NativeSelect aria-label="Fruit" placeholder="Choose a fruit" options={fruit} />`}>
        <NativeSelect aria-label="Fruit" placeholder="Choose a fruit" options={fruit} />
      </Example>

      <Section title="Usage">
        <Code code={`import { NativeSelect } from "@neaguio/design-system";

const fruit = [{ value: "apple", label: "Apple" }, …];

<NativeSelect aria-label="Fruit" options={fruit} />`} />
      </Section>

      <Section title="Groups" description="Pass groups of options to organize long lists.">
        <Example code={`const grouped = [
  { label: "Fruit", options: fruit },
  { label: "Vegetables", options: […] },
];

<NativeSelect aria-label="Food" options={grouped} defaultValue="leek" />`}>
          <NativeSelect aria-label="Food" options={grouped} defaultValue="leek" />
        </Example>
      </Section>

      <Section title="Children" description="Omit options to pass native option elements.">
        <Example code={`<NativeSelect aria-label="Plan">
  <option value="free">Free</option>
  <option value="pro">Pro</option>
</NativeSelect>`}>
          <NativeSelect aria-label="Plan">
            <option value="free">Free</option>
            <option value="pro">Pro</option>
          </NativeSelect>
        </Example>
      </Section>

      <Section title="Sizes" description="Match the height of neighbouring inputs and buttons.">
        <Example code={`<NativeSelect size="sm" aria-label="Small" options={fruit} />
<NativeSelect size="md" aria-label="Medium" options={fruit} />
<NativeSelect size="lg" aria-label="Large" options={fruit} />`}>
          <NativeSelect size="sm" aria-label="Small" options={fruit} />
          <NativeSelect size="md" aria-label="Medium" options={fruit} />
          <NativeSelect size="lg" aria-label="Large" options={fruit} />
        </Example>
      </Section>

      <Section title="Width" description={<>Fills its container by default, like the other form fields. Set <code>fullWidth={"{false}"}</code> to size it to its options, for example in a toolbar.</>}>
        <Example code={`<NativeSelect fullWidth={false} aria-label="Sort" options={sort} />`}>
          <NativeSelect fullWidth={false} aria-label="Sort" options={sort} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A fullWidth select and a toolbar one in a 160px host, with an unbreakable label.">
        <Example code={`<div style={{ width: "160px" }}>
  <NativeSelect aria-label="Long" options={[{ value: "x", label: "averylongunbreakablewordthatmustbreak" }]} />
  <NativeSelect fullWidth={false} aria-label="Sort" options={[{ value: "x", label: "averylongunbreakablewordthatmustbreak" }]} />
</div>`}>
          <div style={{ width: "160px" }}>
            <NativeSelect aria-label="Long" options={[{ value: "x", label: "averylongunbreakablewordthatmustbreak" }]} />
            <NativeSelect fullWidth={false} aria-label="Sort" options={[{ value: "x", label: "averylongunbreakablewordthatmustbreak" }]} />
          </div>
        </Example>
      </Section>

      <Section title="States" description="Disabled and invalid.">
        <Example code={`<NativeSelect disabled aria-label="Disabled" options={fruit} />
<NativeSelect invalid aria-label="Invalid" placeholder="Required" options={fruit} />`}>
          <NativeSelect disabled aria-label="Disabled" options={fruit} />
          <NativeSelect invalid aria-label="Invalid" placeholder="Required" options={fruit} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for simple choices, mobile-first forms and long lists such as countries.", "Use groups to organize many options."]}
          dont={["Use it when the open list must be styled (use Select) or searchable (use Combobox)."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>It is a real <code>&lt;select&gt;</code>, so keyboard, typeahead and screen reader behavior come from the browser.</li>
          <li>Always give it a name with a visible label or <code>aria-label</code>.</li>
          <li><code>invalid</code> sets <code>aria-invalid="true"</code>; pair it with error text.</li>
          <li>The chevron is decorative and hidden from assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
