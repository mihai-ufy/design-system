import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Toggle } from "../../../components/Toggle";
import "./Toggle.css";

const props = [
  ["pressed / defaultPressed", "boolean", "false", "Controlled / initial state."],
  ["variant", '"default" | "outline"', '"default"', "Outline adds a border."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Button height."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["onChange", "(pressed: boolean) => void", "-", "Called after each press."],
  ["...rest", "button attributes", "-", "aria-label, onClick and so on."],
];

export default function TogglePage() {
  const [bold, setBold] = createSignal(false);
  return (
    <PageShell title="Toggle" section="Components">
      <div class="tgp">
        <p>Toggle is a button that stays pressed. Use it for formatting or view options that apply immediately, unlike Switch which represents a setting.</p>

        <h2>Default</h2>
        <div class="tgp__row">
          <Toggle pressed={bold()} onChange={setBold} aria-label="Bold"><b>B</b></Toggle>
          <span>Bold is <code>{bold() ? "on" : "off"}</code></span>
        </div>

        <h2>Variants and sizes</h2>
        <div class="tgp__row">
          <For each={["sm", "md", "lg"] as const}>{(s) => <Toggle size={s} defaultPressed>{s}</Toggle>}</For>
          <Toggle variant="outline">Outline</Toggle>
          <Toggle variant="outline" defaultPressed>Outline on</Toggle>
        </div>

        <h2>Disabled</h2>
        <div class="tgp__row"><Toggle disabled>Disabled</Toggle><Toggle disabled defaultPressed>On</Toggle></div>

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
          <li>Do keep the label constant; the pressed style conveys state.</li>
          <li>Do add <code>aria-label</code> for icon-only toggles.</li>
          <li>Don't change the label to the opposite action ("Mute" to "Unmute").</li>
          <li>Don't use it for settings in a form; use Switch or Checkbox.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a <code>button</code> with <code>aria-pressed</code>.</li>
          <li>Space and Enter toggle it; focus ring is visible on keyboard focus.</li>
        </ul>
      </div>
    </PageShell>
  );
}
