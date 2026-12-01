import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Radio } from "../../../components/Radio";
import "./Radio.css";

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro", description: "Unlimited projects" },
  { value: "team", label: "Team", disabled: true },
];

const props = [
  ["options", "RadioOption[]", "required", "Items with value, label, optional description and disabled."],
  ["label", "JSX.Element", "-", "Group label and accessible name."],
  ["hint / error", "JSX.Element", "-", "Helper text; error also marks the group invalid."],
  ["value / defaultValue", "string", "-", "Controlled / initial selection."],
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Layout of the options."],
  ["size", '"sm" | "md"', '"md"', "Control and text size."],
  ["disabled / required", "boolean", "false", "Applies to the whole group."],
  ["name", "string", "generated", "Form field name."],
  ["onChange", "(value: string) => void", "-", "Called when the selection changes."],
];

export default function RadioPage() {
  const [plan, setPlan] = createSignal("pro");
  return (
    <PageShell title="Radio" section="Components">
      <div class="rdp">
        <p>Radio lets people choose exactly one option from a short list. Options are native radio inputs, so they post with forms.</p>

        <h2>Default</h2>
        <div class="rdp__row">
          <Radio label="Plan" options={plans} value={plan()} onChange={setPlan} hint={`Selected: ${plan()}`} />
        </div>

        <h2>Horizontal and small</h2>
        <div class="rdp__row">
          <Radio label="Density" size="sm" orientation="horizontal" defaultValue="a"
            options={[{ value: "a", label: "Compact" }, { value: "b", label: "Cozy" }, { value: "c", label: "Roomy" }]} />
        </div>

        <h2>Error and disabled</h2>
        <div class="rdp__row">
          <Radio label="Required choice" error="Choose one option." options={plans} />
          <Radio label="Locked" disabled defaultValue="free" options={plans} />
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
          <li>Do preselect the safest or most common option.</li>
          <li>Do use it for two to six mutually exclusive choices.</li>
          <li>Don't use it for on/off settings; use Switch or Checkbox.</li>
          <li>Don't use it for long lists; use Select.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered as <code>role="radiogroup"</code> labelled by the group label.</li>
          <li>Arrow keys move and select; Tab enters and leaves the group (native behavior).</li>
          <li>Errors and hints are linked with <code>aria-describedby</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
