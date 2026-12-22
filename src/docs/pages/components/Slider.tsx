import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Slider } from "../../../../packages/core/src/components/Slider";
import "./Slider.css";

const props: PropRow[] = [
  ["label", "string", "required", "Visible label, bound to the input as its accessible name."],
  ["value", "number | [number, number]", "-", "Controlled value: user input only calls onChange; the readout and fill keep this value until you change it. A `[low, high]` tuple draws a two-thumb range slider."],
  ["defaultValue", "number | [number, number]", "min", "Initial value when uncontrolled. A `[low, high]` tuple starts a two-thumb range slider."],
  ["onChange", "(value: number | [number, number]) => void", "-", "Called with the new number on every input event: while dragging and on each key press. For a range, the new `[low, high]` tuple; the thumbs never cross."],
  ["min / max / step", "number", "0 / 100 / 1", "Range and increment."],
  ["showValue", "boolean", "false", "Shows the current value beside the label, in an output element tied to the input."],
  ["format", "(value: number) => string", "String", "Formats the shown value and sets aria-valuetext (no aria-valuetext without it)."],
  ["disabled", "boolean", "false", "Prevents interaction and removes the slider from the Tab order."],
  ["id", "string", "generated", "Id of the input; the label and the readout point at it."],
  ["class", "string", "-", "Extra class names on the wrapper div, not the input."],
  ["style", "JSX.CSSProperties", "-", "Inline style on the input, merged with the --ds-slider-pct fill variable."],
  ["...rest", "input attributes", "-", "Forwarded to the input: name, aria-describedby, data-* and so on."],
];

export default function SliderPage() {
  const [v, setV] = createSignal(40);
  return (
    <PageShell title="Slider" section="Components" description="Picks a number from a range when the rough position matters more than the exact value, such as volume or opacity.">
      <Example class="sdp__row" code={`const [volume, setVolume] = createSignal(40);

<Slider label="Volume" showValue value={volume()} onChange={setVolume} />`}>
        <Slider label="Volume" showValue value={v()} onChange={setV} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Slider } from "@neaguio/design-system";

<Slider label="Volume" showValue defaultValue={40} />`} />
      </Section>

      <Section title="Steps and formatting" description={<>Use <code>min</code>, <code>max</code> and <code>step</code> for the range and <code>format</code> for the displayed value.</>}>
        <Example class="sdp__row" code={`<Slider label="Opacity" showValue min={0} max={1} step={0.1} defaultValue={0.5}
  format={(n) => \`\${Math.round(n * 100)}%\`} />
<Slider label="Rating" showValue min={1} max={5} defaultValue={3} />
<Slider label="Supercalifragilisticexpialidociousness" showValue min={0} max={1000000} step={1000} defaultValue={123456}
  format={(n) => \`\${n.toLocaleString("en-US")} units\`} />`}>
          <Slider label="Opacity" showValue min={0} max={1} step={0.1} defaultValue={0.5} format={(n) => `${Math.round(n * 100)}%`} />
          <Slider label="Rating" showValue min={1} max={5} defaultValue={3} />
          <Slider label="Supercalifragilisticexpialidociousness" showValue min={0} max={1000000} step={1000} defaultValue={123456} format={(n) => `${n.toLocaleString("en-US")} units`} />
        </Example>
      </Section>


      <Section title="Range" description={<>Pass a <code>[low, high]</code> tuple as <code>value</code> or <code>defaultValue</code> for two thumbs on one track. Each thumb is a native range input, and the low thumb cannot pass the high one.</>}>
        <Example class="sdp__row" code={`const [range, setRange] = createSignal<readonly [number, number]>([20, 80]);

<Slider label="Price" showValue value={range()} onChange={setRange} />`}>
          <Slider label="Price" showValue defaultValue={[20, 80] as const} />
        </Example>
      </Section>

      <Section title="Disabled">
        <Example class="sdp__row" code={`<Slider label="Locked" showValue disabled defaultValue={70} />`}>
          <Slider label="Locked" showValue disabled defaultValue={70} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show the value when users need precision.", <>Use <code>step</code> to keep values meaningful.</>]}
          dont={["Use it when people must type an exact value; use TextField.", "Use it for fewer than three discrete options; use Radio."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Built on a native range input: arrows, Home, End, PageUp and PageDown work.</li>
          <li>The label is bound to the input; <code>format</code> also sets <code>aria-valuetext</code>.</li>
          <li>A range draws two labelled thumbs ("minimum" and "maximum"); each keeps its own native keyboard behaviour.</li>
          <li>The focus ring appears on the thumb for keyboard users.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
