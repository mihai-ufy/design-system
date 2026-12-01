import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { TextField } from "../../../components/TextField";
import "./TextField.css";

const props = [
  ["label", "string", "required", "Visible label, linked to the input with for/id."],
  ["hint", "string", "-", "Helper text shown under the input."],
  ["error", "string", "-", "Error message. Replaces the hint and sets aria-invalid."],
  ["id", "string", "generated", "Input id. A unique id is generated when omitted."],
  ["class", "string", "-", "Extra class names, applied to the input."],
  ["...rest", "JSX.InputHTMLAttributes", "-", "type, value, onInput, placeholder, disabled, required and other native input attributes."],
];

export default function TextFieldPage() {
  const [email, setEmail] = createSignal("");
  const err = () => (email() && !email().includes("@") ? "Enter a valid email address" : undefined);
  return (
    <PageShell title="Text field" section="Components">
      <div class="tfp">
        <p>A text field collects short free text such as a name, email or password. It renders a native <code>&lt;input&gt;</code> with a label and an optional hint or error message.</p>

        <h2>Import</h2>
        <pre><code>{`import { TextField } from "./components/TextField";`}</code></pre>

        <h2>Default</h2>
        <div class="tfp__demo"><TextField label="Name" placeholder="Ada Lovelace" /></div>
        <pre><code>{`<TextField label="Name" placeholder="Ada Lovelace" />`}</code></pre>

        <h2>With hint</h2>
        <div class="tfp__demo"><TextField label="Email" type="email" hint="We never share it" /></div>
        <pre><code>{`<TextField label="Email" type="email" hint="We never share it" />`}</code></pre>

        <h2>Error</h2>
        <p>An error replaces the hint, turns the border red and sets <code>aria-invalid</code>.</p>
        <div class="tfp__demo"><TextField label="Email" type="email" value="ada" error="Enter a valid email address" /></div>
        <pre><code>{`<TextField label="Email" type="email" error="Enter a valid email address" />`}</code></pre>

        <h2>Validation example</h2>
        <p>Type text without an @ to see the error appear.</p>
        <div class="tfp__demo">
          <TextField label="Email" type="email" hint="We never share it" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} error={err()} />
        </div>
        <pre><code>{`const [email, setEmail] = createSignal("");
const err = () => (email() && !email().includes("@") ? "Enter a valid email address" : undefined);

<TextField label="Email" type="email" hint="We never share it"
  value={email()} onInput={(e) => setEmail(e.currentTarget.value)} error={err()} />`}</code></pre>

        <h2>Types and states</h2>
        <div class="tfp__demo">
          <TextField label="Password" type="password" />
          <TextField label="Quantity" type="number" value="1" />
          <TextField label="Disabled" value="Read only value" disabled />
        </div>
        <pre><code>{`<TextField label="Password" type="password" />
<TextField label="Quantity" type="number" value="1" />
<TextField label="Disabled" value="Read only value" disabled />`}</code></pre>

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
        <div class="tfp__dd">
          <div>
            <strong>Do</strong>
            <ul>
              <li>Always give a clear label.</li>
              <li>Use the right <code>type</code> so devices show a suitable keyboard.</li>
              <li>Write errors that say how to fix the problem.</li>
              <li>Use hints for format or privacy notes.</li>
            </ul>
          </div>
          <div>
            <strong>Don't</strong>
            <ul>
              <li>Use placeholder text instead of a label.</li>
              <li>Use it to pick from fixed options. Use Select.</li>
              <li>Use it for on/off values. Use Checkbox or Switch.</li>
              <li>Show an error before the user has finished typing.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The label is a real <code>&lt;label&gt;</code> tied to the input, so clicking it focuses the field and screen readers announce it.</li>
          <li>The hint or error is linked with <code>aria-describedby</code> and read after the label.</li>
          <li>An error sets <code>aria-invalid="true"</code>. The message is text, so state is not conveyed by colour alone.</li>
          <li>The input shows a visible focus ring on keyboard focus.</li>
          <li>Pass <code>required</code>, <code>autocomplete</code> and <code>name</code> for forms and autofill.</li>
        </ul>
      </div>
    </PageShell>
  );
}
