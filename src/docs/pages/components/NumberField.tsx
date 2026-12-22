import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { NumberField } from "../../../../packages/core/src/components/NumberField";

const props: PropRow[] = [
  ["label", "string", "-", "Visible label, bound to the input. Required unless `aria-label` or `aria-labelledby` names it."],
  ["value", "number", "-", "Current value (controlled). Typing calls `onChange` only; the readout keeps this value until you change it."],
  ["defaultValue", "number", "min", "Initial value when uncontrolled. A non-finite value reads as `min`."],
  ["min", "number", "0", "Lower bound. A non-finite value reads as 0."],
  ["max", "number", "-", "Upper bound. A non-finite value, or one below `min`, reads as no upper bound."],
  ["step", "number", "1", "Amount the stepper buttons, ArrowUp/ArrowDown, PageUp/PageDown (ten steps) and Home/End move by. A non-finite or non-positive value reads as 1."],
  ["decimalScale", "number", "derived from step", "Maximum fractional digits a committed value keeps. A negative or non-finite value reads as derived."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Control height and font size. Any other value reads as `\"md\"`."],
  ["hint", "string", "-", "Helper text below the field, linked with `aria-describedby`. A blank or non-string value draws nothing."],
  ["error", "string", "-", "Marks the field invalid and replaces the hint. A blank or non-string value draws nothing."],
  ["prefix / suffix", "JSX.Element", "-", "Content before/after the input, such as a unit. Blank content draws nothing."],
  ["disabled", "boolean", "false", "Only `true` counts. Disables the input and both stepper buttons."],
  ["readOnly", "boolean", "false", "Only `true` counts. The input is read-only and the stepper buttons do nothing."],
  ["onChange", "(value: number) => void", "-", "The parsed value as typed, and the clamped, rounded value on blur and on a step. Only a function counts."],
  ["id", "string", "generated", "Input id; the hint/error id is derived from it."],
  ["class", "string", "-", "Extra class on the root."],
  ["...rest", "input attributes", "-", "Forwarded to the `<input>`: `name`, `placeholder`, `data-*` and event handlers."],
];

export default function NumberFieldPage() {
  return (
    <PageShell title="Number field" section="Components" description="A numeric field with stepper buttons — type a number, or move it by a step — MUI's NumberField, in this system.">
      <Example code={`<NumberField label="Quantity" defaultValue={2} min={1} max={10} />`}>
        <NumberField label="Quantity" defaultValue={2} min={1} max={10} />
      </Example>

      <Section title="Stepping and bounds">
        <Example code={`<NumberField label="Price" defaultValue={9.5} min={0} step={0.5} suffix={<span>$</span>} hint="Whole and half dollars only." />`}>
          <NumberField label="Price" defaultValue={9.5} min={0} step={0.5} suffix={<span>$</span>} hint="Whole and half dollars only." />
        </Example>
        <p>The up and down buttons move by <code>step</code>, and so do ArrowUp and ArrowDown; PageUp and PageDown move ten steps, Home and End jump to the bounds. A button disables at its bound, and a typed value is clamped and rounded when it leaves the field. <code>decimalScale</code> fixes the kept decimals when the step alone would not (a <code>step</code> of <code>1</code> with <code>decimalScale={2}</code> still allows cents).</p>
      </Section>

      <Section title="Controlled">
        <Example code={`const [count, setCount] = createSignal(1);
<NumberField label="Seats" value={count()} onChange={setCount} min={1} max={8} />`}>
          <NumberField label="Seats" defaultValue={1} min={1} max={8} />
        </Example>
        <p>With <code>value</code> and <code>onChange</code>, typing reports the parsed number and the field shows what the parent holds — the parent decides what sticks. Without them the field keeps its own value from <code>defaultValue</code>.</p>
      </Section>

      <Section title="Error">
        <Example code={`<NumberField label="Age" defaultValue={17} min={18} error="You must be at least 18." />`}>
          <NumberField label="Age" defaultValue={17} min={18} error="You must be at least 18." />
        </Example>
        <p>An <code>error</code> replaces the hint, marks the control invalid and links the message with <code>aria-describedby</code>, exactly as on <code>TextField</code>. Use <code>disabled</code> or <code>readOnly</code> to take the whole field, stepper included, out of play.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use NumberField for a bounded number the user may type or step — quantity, age, price.", "Set min, max and step to the real domain, so the buttons cannot walk past it.", "Give the field a visible label; the stepper buttons name themselves after it."]}
          dont={["Use it for free text — use TextField.", "Use it for a continuous or visual value — use Slider or Progress.", "Hide the label and rely on the steppers; the field still needs a name."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The input is a text input with <code>inputmode="decimal"</code>, so partial text such as “-” or “1.” can be typed and is only committed, clamped and rounded, on blur.</li>
          <li>ArrowUp/ArrowDown, PageUp/PageDown, Home and End step the value, and the stepper buttons carry “Increase” and “Decrease” names built from the field label.</li>
          <li>Hint and error are linked with <code>aria-describedby</code>; an error also sets <code>aria-invalid</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
