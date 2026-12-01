import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Slider } from "../../../components/Slider";
import "./Slider.css";

const props = [
  ["label", "string", "required", "Visible label and accessible name."],
  ["value / defaultValue", "number", "min", "Controlled / initial value."],
  ["min / max / step", "number", "0 / 100 / 1", "Range and increment."],
  ["showValue", "boolean", "false", "Shows the current value beside the label."],
  ["format", "(value: number) => string", "-", "Display and aria-valuetext formatting."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["onChange", "(value: number) => void", "-", "Called while dragging or using the keyboard."],
];

export default function SliderPage() {
  const [v, setV] = createSignal(40);
  return (
    <PageShell title="Slider" section="Components">
      <div class="sdp">
        <p>Slider picks a number from a range when the exact value matters less than the rough position, such as volume or opacity.</p>

        <h2>Default</h2>
        <div class="sdp__row">
          <Slider label="Volume" showValue value={v()} onChange={setV} />
        </div>

        <h2>Steps and formatting</h2>
        <div class="sdp__row">
          <Slider label="Opacity" showValue min={0} max={1} step={0.1} defaultValue={0.5} format={(n) => `${Math.round(n * 100)}%`} />
          <Slider label="Rating" showValue min={1} max={5} defaultValue={3} />
        </div>

        <h2>Disabled</h2>
        <div class="sdp__row"><Slider label="Locked" showValue disabled defaultValue={70} /></div>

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
          <li>Do show the value when users need precision.</li>
          <li>Do use <code>step</code> to keep values meaningful.</li>
          <li>Don't use it when people must type an exact value; use TextField.</li>
          <li>Don't use it for fewer than three discrete options; use Radio.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Built on a native range input: arrows, Home, End, PageUp and PageDown work.</li>
          <li>The label is bound to the input; <code>format</code> also sets <code>aria-valuetext</code>.</li>
          <li>The focus ring appears on the thumb for keyboard users.</li>
        </ul>
      </div>
    </PageShell>
  );
}
