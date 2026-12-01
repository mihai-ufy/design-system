import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { NativeSelect } from "../../../components/NativeSelect";
import "./NativeSelect.css";

const props = [
  ["options", "(Option | Group)[]", "-", "Options as { value, label, disabled? } or groups as { label, options, disabled? }. Omit to pass <option> children."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Control height and text size."],
  ["invalid", "boolean", "false", "Danger border and aria-invalid."],
  ["placeholder", "string", "-", "Disabled empty first option shown until a value is chosen."],
  ["defaultValue", "string", "-", "Initially selected value."],
  ["disabled", "boolean", "false", "Disables the control."],
  ["class", "string", "-", "Extra class on the wrapper."],
  ["...rest", "select attributes", "-", "name, value, onChange, aria-label, etc. go to the native select."],
];

const fruit = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
];
const grouped = [
  { label: "Fruit", options: fruit },
  { label: "Vegetables", options: [{ value: "carrot", label: "Carrot" }, { value: "leek", label: "Leek" }] },
];

export default function NativeSelectPage() {
  return (
    <PageShell title="Native select" section="Components">
      <div class="nsel">
        <p>Native select is a styled browser <code>&lt;select&gt;</code>. Unlike the custom Select, it opens the platform picker, which is best on mobile and for long lists, and it works with forms and autofill with no extra code.</p>

        <h2>Default</h2>
        <div class="nsel__row"><NativeSelect aria-label="Fruit" placeholder="Choose a fruit" options={fruit} /></div>

        <h2>Groups</h2>
        <div class="nsel__row"><NativeSelect aria-label="Food" options={grouped} defaultValue="leek" /></div>

        <h2>Children</h2>
        <div class="nsel__row">
          <NativeSelect aria-label="Plan">
            <option value="free">Free</option>
            <option value="pro">Pro</option>
          </NativeSelect>
        </div>

        <h2>Sizes</h2>
        <div class="nsel__row">
          <NativeSelect size="sm" aria-label="Small" options={fruit} />
          <NativeSelect size="md" aria-label="Medium" options={fruit} />
          <NativeSelect size="lg" aria-label="Large" options={fruit} />
        </div>

        <h2>States</h2>
        <div class="nsel__row">
          <NativeSelect disabled aria-label="Disabled" options={fruit} />
          <NativeSelect invalid aria-label="Invalid" placeholder="Required" options={fruit} />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for simple choices, mobile-first forms and long lists such as countries.</li>
          <li>Do use groups to organize many options.</li>
          <li>Don't use it when options need icons, rich content or search; use Select or Combobox.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>It is a real <code>&lt;select&gt;</code>, so keyboard, typeahead and screen reader behavior come from the browser.</li>
          <li>Always give it a name with a visible label or <code>aria-label</code>.</li>
          <li><code>invalid</code> sets <code>aria-invalid="true"</code>; pair it with error text.</li>
          <li>The chevron is decorative and hidden from assistive tech.</li>
        </ul>
      </div>
    </PageShell>
  );
}
