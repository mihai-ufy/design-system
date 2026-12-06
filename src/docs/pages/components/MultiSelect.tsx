import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { MultiSelect } from "../../../components/MultiSelect";

const langs = ["TypeScript", "Rust", "Go", "Python", "Elixir", "Zig"].map((f) => ({ value: f.toLowerCase(), label: f }));

const props: PropRow[] = [
  ["options", "ComboboxOption[]", "-", "Required. Items { value, label, disabled? }; a disabled item can't be picked."],
  ["label", "string", "-", "Required. Visible label (a <label for> the input), also the list's aria-label."],
  ["value", "string[]", "-", "Controlled selection, in chip order: a pick or a removal then only calls onChange."],
  ["defaultValue", "string[]", "[]", "Initial selection when uncontrolled."],
  ["placeholder", "string", "-", "Shown while nothing is selected."],
  ["hint", "string", "-", "Help text under the field, linked with aria-describedby; hidden while error is set."],
  ["error", "string", "-", "Shown in place of the hint; sets aria-invalid and a red border."],
  ["filter", "(option, query) => boolean", "case-insensitive substring of the label", "Which options match the typed text. The full list shows again after each pick."],
  ["disabled", "boolean", "false", "Disables the input and the chips' remove buttons, so the selection can't change."],
  ["name", "string", "-", "Adds one hidden input per selected value: the form posts name=value for each, in chip order."],
  ["onChange", "(value: string[]) => void", "-", "Called with the new array on every pick, unpick and removal (a new pick goes last), also when controlled. Backspace in an empty input calls it even with nothing selected."],
  ["class", "string", "-", "Extra class names on the root <div>."],
  ["style", "JSX.CSSProperties | string", "-", "Inline style on the root <div>. MultiSelect takes no other attributes."],
];

export default function MultiSelectPage() {
  const [v, setV] = createSignal<string[]>(["rust"]);
  return (
    <PageShell title="Multi select" section="Components" description="Picks several options from a searchable list; chosen items appear as chips that can be removed individually.">
      <Example minHeight={340} code={`const langs = ["TypeScript", "Rust", "Go", "Python", "Elixir", "Zig"].map((l) => ({ value: l.toLowerCase(), label: l }));
const [value, setValue] = createSignal<string[]>(["rust"]);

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

const langs = [{ value: "rust", label: "Rust" }, { value: "go", label: "Go" }];

<MultiSelect label="Languages" options={langs} />`} />
      </Section>

      <Section title="Error and disabled" description="error marks the field invalid; disabled locks the current selection.">
        <Example minHeight={260} code={`const langs = ["TypeScript", "Rust", "Go", "Python", "Elixir", "Zig"].map((l) => ({ value: l.toLowerCase(), label: l }));

<MultiSelect label="Required" placeholder="Pick languages..." options={langs} error="Select at least one." />
<MultiSelect label="Locked" options={langs} disabled defaultValue={["go", "zig"]} />`}>
          <MultiSelect label="Required" placeholder="Pick languages..." options={langs} error="Select at least one." />
          <MultiSelect label="Locked" options={langs} disabled defaultValue={["go", "zig"]} />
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
          <li>Same ARIA 1.2 combobox pattern as Combobox, with <code>aria-multiselectable</code> on the listbox: Arrow Down or Up opens the list on the first selected option (in list order) and moves with wrapping, Enter picks the active option or, if it is selected, removes it, Escape closes.</li>
          <li>Backspace in an empty input removes the last chip. Each chip's remove button is named "Remove" plus the label but is out of the tab order: from the keyboard, use Backspace or pick the option again.</li>
          <li>The popup stays open after a choice, with the typed filter cleared, so several can be picked in one pass.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
