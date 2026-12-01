import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Button } from "../../../components/Button";
import "./Button.css";

const props = [
  ["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Visual emphasis."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Height and padding."],
  ["shape", '"square" | "pill" | "circle"', '"square"', "Corner style. Use circle for icon-only buttons."],
  ["loading", "boolean", "false", "Shows a spinner, sets aria-busy and disables the button."],
  ["prefix", "JSX.Element", "-", "Content before the label."],
  ["suffix", "JSX.Element", "-", "Content after the label."],
  ["fullWidth", "boolean", "false", "Fills the container width."],
  ["disabled", "boolean", "false", "Disables interaction."],
  ["type", "string", '"button"', "Native button type; set to submit inside forms."],
];

export default function ButtonPage() {
  return (
    <PageShell title="Button" section="Components">
      <div class="btnp">
        <p>Buttons trigger actions. Pick the variant by how important the action is on the page, and keep one primary button per view.</p>

        <h2>Variants</h2>
        <div class="btnp__row">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>

        <h2>Sizes</h2>
        <div class="btnp__row">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>

        <h2>Shapes</h2>
        <div class="btnp__row">
          <Button shape="square">Square</Button>
          <Button shape="pill">Pill</Button>
          <Button shape="circle" aria-label="Add">+</Button>
        </div>

        <h2>Prefix and suffix</h2>
        <div class="btnp__row">
          <Button prefix={<span aria-hidden="true">+</span>}>New project</Button>
          <Button variant="secondary" suffix={<span aria-hidden="true">→</span>}>Continue</Button>
        </div>

        <h2>States</h2>
        <div class="btnp__row">
          <Button loading>Saving</Button>
          <Button variant="secondary" loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>Disabled</Button>
        </div>

        <h2>Full width</h2>
        <div class="btnp__row"><Button fullWidth>Sign in</Button></div>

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
        <div class="btnp__dos">
          <div class="btnp__do"><strong>Do</strong><br />Use short, verb-led labels such as "Save changes".</div>
          <div class="btnp__dont"><strong>Don't</strong><br />Place several primary buttons side by side.</div>
          <div class="btnp__do"><strong>Do</strong><br />Use loading for async actions so the width stays stable.</div>
          <div class="btnp__dont"><strong>Don't</strong><br />Use a button to navigate; use a link instead.</div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a native <code>button</code>, so Enter and Space activate it.</li>
          <li>A visible focus ring appears on keyboard focus.</li>
          <li>Icon-only buttons need an <code>aria-label</code>.</li>
          <li>Loading sets <code>aria-busy</code> and disables the button to prevent double submits.</li>
        </ul>
      </div>
    </PageShell>
  );
}
