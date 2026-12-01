import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { TextField } from "../../../components/TextField";
import "./TextField.css";

const props = [
  ["label", "string", "required", "Visible label, linked to the input."],
  ["hint", "string", "-", "Helper text shown below the field."],
  ["error", "string", "-", "Error message; marks the field invalid and replaces the hint."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Control height and font size."],
  ["prefix", "JSX.Element", "-", "Content before the input, such as an icon or https://."],
  ["suffix", "JSX.Element", "-", "Content after the input, such as a unit or .com."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["...input attrs", "InputHTMLAttributes", "-", "type, value, placeholder, onInput, etc. are passed to the input."],
];

export default function TextFieldPage() {
  const [value, setValue] = createSignal("");
  return (
    <PageShell title="Text field" section="Components">
      <div class="tf">
        <p>Text fields let people enter and edit a single line of text. Every field has a visible label.</p>

        <h2>Default</h2>
        <div class="tf__row">
          <TextField label="Name" placeholder="Ada Lovelace" value={value()} onInput={(e) => setValue(e.currentTarget.value)} hint={`${value().length} characters`} />
        </div>

        <h2>Sizes</h2>
        <div class="tf__row">
          <TextField label="Small" size="sm" placeholder="sm" />
          <TextField label="Medium" size="md" placeholder="md" />
          <TextField label="Large" size="lg" placeholder="lg" />
        </div>

        <h2>Prefix and suffix</h2>
        <div class="tf__row">
          <TextField label="Website" prefix="https://" suffix=".com" placeholder="example" />
          <TextField label="Search" prefix="🔍" placeholder="Search…" type="search" />
          <TextField label="Price" prefix="$" suffix="USD" placeholder="0.00" inputmode="decimal" />
        </div>

        <h2>States</h2>
        <div class="tf__row">
          <TextField label="With hint" hint="We never share your email." type="email" />
          <TextField label="Error" error="Enter a valid email." value="nope" type="email" />
          <TextField label="Disabled" disabled value="Read only value" />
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
        <div class="tf__cols">
          <div class="tf__do"><strong>Do</strong><p>Use a clear label and put format examples in the hint. Say how to fix errors.</p></div>
          <div class="tf__dont"><strong>Don't</strong><p>Use placeholder text as the only label, or show errors like "Invalid input".</p></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The label is associated through <code>for</code>/<code>id</code>; the id is generated if omitted.</li>
          <li>Hint and error text are linked with <code>aria-describedby</code>; errors set <code>aria-invalid</code>.</li>
          <li>The whole control shows a focus ring on keyboard focus (<code>:focus-within</code>).</li>
          <li>Prefix and suffix are visual; if they carry meaning, include it in the label.</li>
        </ul>
      </div>
    </PageShell>
  );
}
