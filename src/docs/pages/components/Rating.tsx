import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Rating } from "../../../../packages/core/src/components/Rating";

const props: PropRow[] = [
  ["value", "number", "-", "Current rating (controlled). Non-numbers read as 0; out-of-range and off-grid values snap to the nearest step."],
  ["defaultValue", "number", "0", "Initial rating when uncontrolled; 0 is unrated. Cleaned the same way as `value`."],
  ["max", "number", "5", "Number of stars; a non-finite or sub-1 value reads as 5, and the count caps at 10."],
  ["precision", '"0.5" | 1', "1", "Smallest step. Only 0.5 counts: each star then splits into left and right half buttons."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Star size."],
  ["readOnly", "boolean", "false", "Only `true` counts: shows the rating without making any star interactive."],
  ["disabled", "boolean", "false", "Only `true` counts: disables every star."],
  ["label", "string", '"Rating"', "Accessible name of the radiogroup; wins over `aria-label`, a blank name reads as \"Rating\"."],
  ["onChange", "(value: number) => void", "-", "Called with the new rating on a press or an arrow key, also when controlled."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "id, data-* and other attributes go to the root; `aria-label` names the group when `label` is absent."],
];

function Controlled() {
  const [value, setValue] = createSignal(0);
  return (
    <div>
      <Rating label="Product quality" value={value()} onChange={setValue} />
      <p style={{ margin: "var(--ds-space-2) 0 0" }}>{value() === 0 ? "Unrated" : `${value()} of 5`}</p>
    </div>
  );
}

export default function RatingPage() {
  return (
    <PageShell title="Rating" section="Components" description="A star rating input: one radio per step in a radiogroup, arrow keys move it, and half steps split each star in two.">
      <Example code={`<Rating label="Product quality" defaultValue={4} />`}>
        <Rating label="Product quality" defaultValue={4} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Rating } from "@neaguio/design-system";

<Rating label="Product quality" defaultValue={4} onChange={(value) => save(value)} />`} />
      </Section>

      <Section title="Controlled">
        <Example code={`const [value, setValue] = createSignal(0);

<Rating label="Product quality" value={value()} onChange={setValue} />`}>
          <Controlled />
        </Example>
      </Section>

      <Section title="Half steps">
        <Example code={`<Rating label="Product quality" precision={0.5} defaultValue={3.5} />`}>
          <Rating label="Product quality" precision={0.5} defaultValue={3.5} />
        </Example>
      </Section>

      <Section title="Sizes and maximum">
        <Example code={`<Rating label="Small" size="sm" defaultValue={2} />
<Rating label="Large" size="lg" defaultValue={5} />
<Rating label="Score" max={10} defaultValue={7} />`}>
          <div style={{ display: "flex", gap: "var(--ds-space-6)", "flex-wrap": "wrap", "align-items": "center" }}>
            <Rating label="Small" size="sm" defaultValue={2} />
            <Rating label="Large" size="lg" defaultValue={5} />
            <Rating label="Score" max={10} defaultValue={7} />
          </div>
        </Example>
      </Section>

      <Section title="Read-only and disabled">
        <Example code={`<Rating label="Average" readOnly value={4} />
<Rating label="Locked" disabled defaultValue={3} />`}>
          <div style={{ display: "flex", gap: "var(--ds-space-6)", "flex-wrap": "wrap", "align-items": "center" }}>
            <Rating label="Average" readOnly value={4} />
            <Rating label="Locked" disabled defaultValue={3} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Give every rating a label naming what is being rated.", "Use half steps only when half a star means something.", "Keep the maximum consistent within one product."]}
          dont={["Use a rating for progress or scores that are not judgments.", "Clear a rating by pressing the checked star — it keeps the value.", "Rely on star fill alone: the checked star is announced by name."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Stars are `role="radio"` buttons in a `radiogroup`; the checked star is the only tab stop and is named ("3 stars").</li>
          <li>Arrow keys move the rating and focus together (Up/Right up, Down/Left down, mirrored in RTL); Home and End jump to the ends.</li>
          <li>Read-only and disabled ratings disable every star, so no star is focusable or pressable.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
