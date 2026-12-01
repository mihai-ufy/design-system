import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Switch } from "../../../components/Switch";
import "./Switch.css";

const props = [
  ["label", "JSX.Element", "required", "Text shown next to the switch. Also its accessible name."],
  ["checked", "boolean", "-", "Controlled state. Pair with onChange."],
  ["defaultChecked", "boolean", "-", "Initial state when uncontrolled."],
  ["disabled", "boolean", "false", "Prevents interaction and dims the control."],
  ["name", "string", "-", "Name of the hidden input, so the value is submitted with a form."],
  ["onChange", "(checked: boolean) => void", "-", "Called with the new state when the user toggles."],
];

export default function SwitchPage() {
  const [on, setOn] = createSignal(false);
  return (
    <PageShell title="Switch" section="Components">
      <div class="sw">
        <p>A switch turns a setting on or off and the change takes effect immediately. It is built on Kobalte's Switch, so it is keyboard accessible and exposes the <code>switch</code> role.</p>

        <h2>Usage</h2>
        <pre><code>{`import { Switch } from "./components/Switch";

<Switch label="Notifications" checked={on()} onChange={setOn} />`}</code></pre>

        <h2>Examples</h2>
        <h3>Controlled</h3>
        <div class="sw__demo">
          <Switch label="Notifications" checked={on()} onChange={setOn} />
          <span>State: <code>{on() ? "on" : "off"}</code></span>
        </div>

        <h3>States</h3>
        <div class="sw__demo">
          <div class="sw__stack">
            <Switch label="Off (default)" />
            <Switch label="On by default" defaultChecked />
          </div>
          <div class="sw__stack">
            <Switch label="Disabled, off" disabled />
            <Switch label="Disabled, on" disabled defaultChecked />
          </div>
        </div>

        <h3>In a form</h3>
        <p>With <code>name</code>, the value is submitted with the surrounding form.</p>
        <div class="sw__demo">
          <Switch label="Email digest" name="digest" defaultChecked />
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
        <div class="sw__cols">
          <div class="sw__do">
            <strong>Do</strong>
            <ul>
              <li>Use for settings that apply instantly, with no save step.</li>
              <li>Write labels that name the setting, not the action: "Notifications".</li>
              <li>Keep the label visible and next to the control.</li>
            </ul>
          </div>
          <div class="sw__dont">
            <strong>Don't</strong>
            <ul>
              <li>Use inside a form that needs a submit button to take effect. Use a Checkbox.</li>
              <li>Pick one of several options. Use Select or radios.</li>
              <li>Change the label text when the state changes.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered with a hidden native checkbox input and <code>role="switch"</code> semantics from Kobalte.</li>
          <li>Tab focuses the switch; Space toggles it. A focus ring appears for keyboard focus only.</li>
          <li>The label is associated with the input, and clicking it toggles the switch.</li>
          <li>Disabled switches are dimmed and skipped by keyboard navigation.</li>
          <li>State is shown by position and color, so it does not rely on color alone.</li>
        </ul>
      </div>
    </PageShell>
  );
}
