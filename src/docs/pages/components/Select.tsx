import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Select } from "../../../components/Select";
import "./Select.css";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
];

const props = [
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
];

export default function SelectPage() {
  const [v, setV] = createSignal<string | null>(null);
  return (
    <PageShell title="Select" section="Components">
      <div class="sel">
        <p>Select lets people choose one option from a list that opens on demand. Built on Kobalte, so it supports full keyboard navigation, typeahead and screen readers.</p>

        <h2>Default</h2>
        <div class="sel__row"><Select label="Fruit" options={fruits} placeholder="Choose a fruit" /></div>

        <h2>Sizes</h2>
        <div class="sel__row">
          <Select size="sm" label="Small" options={fruits} defaultValue="apple" />
          <Select size="md" label="Medium" options={fruits} defaultValue="banana" />
          <Select size="lg" label="Large" options={fruits} defaultValue="cherry" />
        </div>

        <h2>States</h2>
        <div class="sel__row">
          <Select label="With description" description="Pick your favorite." options={fruits} />
          <Select label="Disabled" options={fruits} disabled defaultValue="apple" />
          <Select label="Error" error="A fruit is required." options={fruits} />
        </div>

        <h2>Controlled</h2>
        <div class="sel__row">
          <Select label="Fruit" options={fruits} onChange={setV} />
          <span>Selected: <code>{v() ?? "none"}</code></span>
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
        <div class="sel__dd">
          <div><strong>Do</strong><ul>
            <li>Use for 5 or more options, or when space is tight.</li>
            <li>Always provide a label and a clear placeholder.</li>
            <li>Order options logically, such as alphabetical or by frequency.</li>
          </ul></div>
          <div><strong>Don't</strong><ul>
            <li>Use for 2 to 4 options that fit as radios or tabs.</li>
            <li>Hide critical actions inside a select.</li>
            <li>Use long labels that truncate.</li>
          </ul></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Trigger exposes a listbox popup; the label is associated automatically.</li>
          <li>Arrow keys move, Enter or Space selects, Escape closes, letters jump to a match.</li>
          <li>Error and description text are linked via <code>aria-describedby</code>.</li>
          <li>Focus is shown with a visible ring; disabled items are skipped.</li>
        </ul>
      </div>
    </PageShell>
  );
}
