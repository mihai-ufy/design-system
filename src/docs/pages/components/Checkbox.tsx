import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Checkbox } from "../../../components/Checkbox";
import "./Checkbox.css";

const props = [
  ["label", "JSX.Element", "required", "Visible label text."],
  ["description", "JSX.Element", "-", "Secondary text under the label."],
  ["checked", "boolean", "-", "Controlled checked state."],
  ["defaultChecked", "boolean", "false", "Initial state when uncontrolled."],
  ["indeterminate", "boolean", "false", "Shows a mixed state; takes visual precedence over checked."],
  ["disabled", "boolean", "false", "Prevents interaction and dims the control."],
  ["required", "boolean", "false", "Marks the field as required in forms."],
  ["invalid", "boolean", "false", "Shows the error style."],
  ["size", '"sm" | "md"', '"md"', "Control and label size."],
  ["name / value", "string", "-", "Form submission fields."],
  ["onChange", "(checked: boolean) => void", "-", "Called when the user toggles the checkbox."],
];

export default function CheckboxPage() {
  const [on, setOn] = createSignal(true);
  const [items, setItems] = createSignal([true, false, false]);
  const all = () => items().every(Boolean);
  const some = () => items().some(Boolean);
  const toggleAll = (v: boolean) => setItems(items().map(() => v));
  const toggle = (i: number, v: boolean) => setItems(items().map((x, j) => (j === i ? v : x)));

  return (
    <PageShell title="Checkbox" section="Components">
      <div class="cbx">
        <p>A checkbox lets people toggle an option on or off, or pick any number of options from a list. It is built on Kobalte, so keyboard and screen reader behavior come for free.</p>

        <h2>Default</h2>
        <div class="cbx__row">
          <Checkbox label="Subscribe to updates" checked={on()} onChange={setOn} />
          <span>State: {on() ? "checked" : "unchecked"}</span>
        </div>

        <h2>Sizes</h2>
        <div class="cbx__row">
          <Checkbox size="sm" label="Small" defaultChecked />
          <Checkbox size="md" label="Medium" defaultChecked />
        </div>

        <h2>States</h2>
        <div class="cbx__row">
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Indeterminate" indeterminate />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
          <Checkbox label="Invalid" invalid />
        </div>

        <h2>With description</h2>
        <div class="cbx__row">
          <Checkbox label="Email notifications" description="Receive a summary of activity once a day." />
        </div>

        <h2>Indeterminate group</h2>
        <p>Use the indeterminate state for a parent checkbox when only some children are selected.</p>
        <div class="cbx__row">
          <div class="cbx__col">
            <Checkbox label="Select all" checked={all()} indeterminate={some() && !all()} onChange={toggleAll} />
            <For each={["Design", "Engineering", "Marketing"]}>{(n, i) => (
              <div style={{ "padding-inline-start": "var(--ds-space-6)" }}>
                <Checkbox label={n} checked={items()[i()]} onChange={(v) => toggle(i(), v)} />
              </div>
            )}</For>
          </div>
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

        <h2>Guidance</h2>
        <ul>
          <li>Do use checkboxes for independent choices where several can be selected.</li>
          <li>Do write labels that describe the option, not the action, for example "Email notifications".</li>
          <li>Don't use a checkbox for an instant on/off setting; use a Switch.</li>
          <li>Don't use checkboxes for mutually exclusive options; use radios.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a native checkbox input, so Space toggles it and Tab moves focus.</li>
          <li>The label is associated with the input; clicking the label toggles the checkbox.</li>
          <li>Indeterminate is exposed to assistive tech as a mixed state.</li>
          <li>A visible focus ring appears on keyboard focus only.</li>
        </ul>
      </div>
    </PageShell>
  );
}
