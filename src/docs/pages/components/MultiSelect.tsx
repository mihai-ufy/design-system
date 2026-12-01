import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { MultiSelect } from "../../../components/MultiSelect";
import "./MultiSelect.css";

const langs = ["TypeScript", "Rust", "Go", "Python", "Elixir", "Zig"].map((f) => ({ value: f.toLowerCase(), label: f }));

const props = [
  ["options", "MultiSelectOption[]", "required", "Items with value, label and optional disabled."],
  ["label", "string", "required", "Visible label and accessible name."],
  ["value / defaultValue", "string[]", "[]", "Controlled / initial selection."],
  ["placeholder", "string", "-", "Shown while nothing is selected."],
  ["hint / error", "string", "-", "Helper text; error marks the field invalid."],
  ["filter", "(option, query) => boolean", "substring", "Custom matching."],
  ["disabled / name", "boolean / string", "-", "Disable; hidden inputs named for forms."],
  ["onChange", "(value: string[]) => void", "-", "Called when the selection changes."],
];

export default function MultiSelectPage() {
  const [v, setV] = createSignal<string[]>(["rust"]);
  return (
    <PageShell title="MultiSelect" section="Components">
      <div class="msp">
        <p>MultiSelect picks several options from a searchable list. Chosen items appear as chips that can be removed individually.</p>

        <h2>Default</h2>
        <div class="msp__row">
          <MultiSelect label="Languages" placeholder="Add a language..." options={langs} value={v()} onChange={setV} hint={`${v().length} selected`} />
        </div>

        <h2>Error and disabled</h2>
        <div class="msp__row">
          <MultiSelect label="Required" options={langs} error="Select at least one." />
          <MultiSelect label="Locked" options={langs} disabled defaultValue={["go", "zig"]} />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it when users may pick many items from a long list.</li>
          <li>Do keep option labels short so chips stay compact.</li>
          <li>Don't use it for fewer than five options; use Checkbox.</li>
          <li>Don't use it for a single choice; use Combobox.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Same ARIA 1.2 combobox pattern as Combobox, with <code>aria-multiselectable</code> on the listbox.</li>
          <li>Backspace in an empty input removes the last chip; each chip has a labelled remove button.</li>
          <li>The popup stays open after a choice so several can be picked in one pass.</li>
        </ul>
      </div>
    </PageShell>
  );
}
