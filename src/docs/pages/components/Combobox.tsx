import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Combobox } from "../../../components/Combobox";
import "./Combobox.css";

const fruits = ["Apple", "Banana", "Cherry", "Grape", "Mango", "Orange", "Peach"].map((f) => ({ value: f.toLowerCase(), label: f }));

const props = [
  ["options", "ComboboxOption[]", "required", "Items with value, label and optional disabled."],
  ["label", "string", "required", "Visible label and accessible name."],
  ["value / defaultValue", "string | null", "null", "Controlled / initial selection."],
  ["placeholder", "string", "-", "Shown when nothing is typed or selected."],
  ["hint / error", "string", "-", "Helper text; error marks the field invalid."],
  ["filter", "(option, query) => boolean", "substring", "Custom matching."],
  ["disabled / name", "boolean / string", "-", "Disable; hidden input name for forms."],
  ["onChange", "(value: string | null) => void", "-", "Called when an option is chosen."],
];

export default function ComboboxPage() {
  const [v, setV] = createSignal<string | null>(null);
  return (
    <PageShell title="Combobox" section="Components">
      <div class="cmp">
        <p>Combobox is a Select you can type into. Use it when the list is long enough that filtering beats scrolling.</p>

        <h2>Default</h2>
        <div class="cmp__row">
          <Combobox label="Fruit" placeholder="Search fruit..." options={fruits} value={v()} onChange={setV} hint={`Selected: ${v() ?? "none"}`} />
        </div>

        <h2>Error and disabled</h2>
        <div class="cmp__row">
          <Combobox label="Required" options={fruits} error="Pick a fruit." />
          <Combobox label="Locked" options={fruits} disabled defaultValue="mango" />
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
          <li>Do use it for lists of roughly ten or more items.</li>
          <li>Do show a clear empty state ("No results" is built in).</li>
          <li>Don't allow free text here; the value must be one of the options.</li>
          <li>Don't use it for short lists; use Select or Radio.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Follows the ARIA 1.2 combobox pattern: <code>role="combobox"</code>, <code>aria-expanded</code>, <code>aria-activedescendant</code> and a <code>listbox</code>.</li>
          <li>Arrow keys move, Enter selects, Escape closes; focus stays in the input.</li>
          <li>Selected options are marked with <code>aria-selected</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
