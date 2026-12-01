import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Switch } from "../../../components/Switch";
import "./Switch.css";

const props = [
  ["label", "JSX.Element", "required", "Visible label, also the accessible name."],
  ["checked", "boolean", "-", "Controlled state."],
  ["defaultChecked", "boolean", "false", "Initial state when uncontrolled."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Track and thumb size."],
  ["disabled", "boolean", "false", "Prevents interaction and dims the control."],
  ["name", "string", "-", "Form field name for the hidden input."],
  ["onChange", "(checked: boolean) => void", "-", "Called when the user toggles the switch."],
];

export default function SwitchPage() {
  const [on, setOn] = createSignal(false);
  return (
    <PageShell title="Switch" section="Components">
      <div class="swp">
        <p>A switch toggles a single setting between on and off, and takes effect immediately. Built on Kobalte, so keyboard and screen reader support come built in.</p>

        <h2>Default</h2>
        <div class="swp__row">
          <Switch label="Notifications" checked={on()} onChange={setOn} />
          <span>State: <code>{on() ? "on" : "off"}</code></span>
        </div>

        <h2>Sizes</h2>
        <div class="swp__row">
          <For each={["sm", "md", "lg"] as const}>{(s) => <Switch size={s} label={`Size ${s}`} defaultChecked />}</For>
        </div>

        <h2>States</h2>
        <div class="swp__row">
          <Switch label="Off" />
          <Switch label="On" defaultChecked />
          <Switch label="Disabled off" disabled />
          <Switch label="Disabled on" disabled defaultChecked />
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
        <div class="swp__dos">
          <div><strong>Do</strong><p>Use for settings that apply instantly, such as enabling notifications. Write labels that name the setting, not the action.</p></div>
          <div><strong>Don't</strong><p>Use a switch when changes need a Save button or submit step; use a checkbox instead. Don't flip the label text when the state changes.</p></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a native checkbox input with <code>role="switch"</code>; Space toggles it.</li>
          <li>The label is associated with the input, and clicking it toggles the switch.</li>
          <li>A visible focus ring appears on keyboard focus only.</li>
          <li>State is conveyed by position and color, and exposed to assistive tech via <code>aria-checked</code>.</li>
          <li>Disabled switches are removed from the tab order.</li>
        </ul>
      </div>
    </PageShell>
  );
}
