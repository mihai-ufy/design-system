import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Slider } from "../../../components/Slider";
import "./Slider.css";

const props: PropRow[] = [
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
    <PageShell title="Slider" section="Components" description="Picks a number from a range when the rough position matters more than the exact value, such as volume or opacity.">
      <Example class="sdp__row" code={`const [volume, setVolume] = createSignal(40);

<Slider label="Volume" showValue value={volume()} onChange={setVolume} />`}>
        <Slider label="Volume" showValue value={v()} onChange={setV} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Slider } from "@mihai-ufy/design-system";

<Slider label="Volume" showValue defaultValue={40} />`} />
      </Section>

      <Section title="Steps and formatting" description={<>Use <code>min</code>, <code>max</code> and <code>step</code> for the range and <code>format</code> for the displayed value.</>}>
        <Example class="sdp__row" code={`<Slider label="Opacity" showValue min={0} max={1} step={0.1} defaultValue={0.5}
  format={(n) => \`\${Math.round(n * 100)}%\`} />
<Slider label="Rating" showValue min={1} max={5} defaultValue={3} />`}>
          <Slider label="Opacity" showValue min={0} max={1} step={0.1} defaultValue={0.5} format={(n) => `${Math.round(n * 100)}%`} />
          <Slider label="Rating" showValue min={1} max={5} defaultValue={3} />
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
          <li>The focus ring appears on the thumb for keyboard users.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
