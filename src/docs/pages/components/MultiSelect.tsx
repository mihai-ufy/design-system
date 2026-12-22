import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { MultiSelect } from "../../../../packages/core/src/components/MultiSelect";

const langs = ["TypeScript", "Rust", "Go", "Python", "Elixir", "Zig"].map((f) => ({ value: f.toLowerCase(), label: f }));

const props: PropRow[] = [
  ["options", "MultiSelectOption[]", "-", "Required. Items with value, label and optional disabled."],
  ["label", "string", "-", "Required. Visible label and accessible name."],
  ["value", "string[]", "-", "Controlled selection."],
  ["defaultValue", "string[]", "[]", "Initial selection."],
  ["placeholder", "string", "-", "Shown while nothing is selected."],
  ["hint", "string", "-", "Helper text."],
  ["error", "string", "-", "Error text; marks the field invalid."],
  ["filter", "(option, query) => boolean", "substring", "Custom matching."],
  ["disabled", "boolean", "false", "Disables the field."],
  ["name", "string", "-", "Hidden inputs named for forms."],
  ["onChange", "(value: string[]) => void", "-", "Called when the selection changes."],
];

export default function MultiSelectPage() {
  const [v, setV] = createSignal<string[]>(["rust"]);
  return (
    <PageShell title="Multi select" section="Components" description="Picks several options from a searchable list; chosen items appear as chips that can be removed individually.">
      <Example minHeight={340} code={`const [value, setValue] = createSignal<string[]>(["rust"]);

<MultiSelect
  label="Languages"
  placeholder="Add a language..."
  options={langs}
  value={value()}
  onChange={setValue}
  hint={\`\${value().length} selected\`}
/>`}>
        <MultiSelect label="Languages" placeholder="Add a language..." options={langs} value={v()} onChange={setV} hint={`${v().length} selected`} />
      </Example>

      <Section title="Usage">
        <Code code={`import { MultiSelect } from "@neaguio/design-system";

const langs = [{ value: "rust", label: "Rust" }, …];

<MultiSelect label="Languages" options={langs} />`} />
      </Section>

      <Section title="Error and disabled" description="error marks the field invalid; disabled locks the current selection.">
        <Example minHeight={380} code={`<MultiSelect label="Required" placeholder="Pick languages..." options={langs} error="Select at least one." />
<MultiSelect label="Locked" options={langs} disabled defaultValue={["go", "zig"]} />`}>
          <MultiSelect label="Required" placeholder="Pick languages..." options={langs} error="Select at least one." />
          <MultiSelect label="Locked" options={langs} disabled defaultValue={["go", "zig"]} />
        </Example>
      </Section>

      <Section title="Narrow host" description="The control gives up width first: in a 120px host the chips wrap and the input keeps its 64px floor inside the padding, instead of eating into it.">
        <Example minHeight={380} code={`<div style={{ width: "120px" }}>
  <MultiSelect label="Languages" placeholder="Add..." options={langs} defaultValue={["rust", "go"]} />
</div>`}>
          <div style={{ width: "120px" }}>
            <MultiSelect label="Languages" placeholder="Add..." options={langs} defaultValue={["rust", "go"]} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it when users may pick many items from a long list.", "Keep option labels short so chips stay compact."]}
          dont={["Use it for fewer than five options; use Checkbox.", "Use it for a single choice; use Combobox."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Same ARIA 1.2 combobox pattern as Combobox, with <code>aria-multiselectable</code> on the listbox.</li>
          <li>Backspace in an empty input removes the last chip; each chip has a labelled remove button.</li>
          <li>The popup stays open after a choice so several can be picked in one pass.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
