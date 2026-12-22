import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Stepper } from "../../../../packages/core/src/components/Stepper";

const props: PropRow[] = [
  ["steps", "StepperStep[]", "-", "Steps to draw: `label`, optional `description`, `icon`, `content`, `disabled` and `completed`. Entries without a usable label drop out."],
  ["activeStep", "number", "-", "Active step index (controlled). Non-numbers read as 0; out-of-range values clamp to the first/last step."],
  ["defaultActiveStep", "number", "0", "Initially active step when uncontrolled; cleaned the same way as `activeStep`."],
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout."],
  ["alternativeLabel", "boolean", "false", "Only `true` counts, and only horizontally: the label sits under its marker."],
  ["nonLinear", "boolean", "false", "Only `true` counts: every enabled step is selectable, not just completed steps and the next one."],
  ["onChange", "(activeStep: number) => void", "-", "Called with the new active index when a step is pressed, also when controlled."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "ol attributes", "-", "id, data-* and other attributes go to the root; `aria-label` names the stepper."],
];

function Interactive() {
  const [step, setStep] = createSignal(0);
  return (
    <div>
      <Stepper
        nonLinear
        steps={[
          { label: "Cart", description: "3 items", content: <p>Review the items in the cart.</p> },
          { label: "Payment", content: <p>Pay for the order.</p> },
          { label: "Done", content: <p>Order confirmed.</p> },
        ]}
        activeStep={step()}
        onChange={setStep}
      />
      <p style={{ margin: "var(--ds-space-2) 0 0" }}>Active step: {step() + 1} of 3</p>
    </div>
  );
}

export default function StepperPage() {
  return (
    <PageShell title="Stepper" section="Components" description="A multi-step progress indicator: numbered or check-marked steps, linear by default, with content under the active step.">
      <Example code={`<Stepper steps={[{ label: "Cart" }, { label: "Payment" }, { label: "Done" }]} defaultActiveStep={1} />`}>
        <Stepper steps={[{ label: "Cart" }, { label: "Payment" }, { label: "Done" }]} defaultActiveStep={1} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Stepper } from "@neaguio/design-system";

<Stepper steps={[{ label: "Cart" }, { label: "Payment" }, { label: "Done" }]} defaultActiveStep={1} onChange={(step) => save(step)} />`} />
      </Section>

      <Section title="Interactive, non-linear">
        <Example code={`const [step, setStep] = createSignal(0);

<Stepper nonLinear steps={…} activeStep={step()} onChange={setStep} />`}>
          <Interactive />
        </Example>
      </Section>

      <Section title="Vertical with descriptions">
        <Example code={`<Stepper orientation="vertical" steps={[
  { label: "Account", description: "Name and email" },
  { label: "Address", description: "Where to ship" },
  { label: "Review" },
]} defaultActiveStep={1} />`}>
          <Stepper orientation="vertical" steps={[
            { label: "Account", description: "Name and email" },
            { label: "Address", description: "Where to ship" },
            { label: "Review" },
          ]} defaultActiveStep={1} />
        </Example>
      </Section>

      <Section title="Alternative labels">
        <Example code={`<Stepper alternativeLabel steps={[{ label: "Cart" }, { label: "Payment" }, { label: "Done" }]} defaultActiveStep={1} />`}>
          <Stepper alternativeLabel steps={[{ label: "Cart" }, { label: "Payment" }, { label: "Done" }]} defaultActiveStep={1} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep steps in the order the user actually moves through.", "Mark the active step's content as the next thing to do.", "Use non-linear only when steps can be revisited in any order."]}
          dont={["Use a stepper for a single value's progress — use Progress or Gauge.", "Hide progress behind step names the user cannot map to the task.", "Let a disabled step look selectable."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Steps are buttons in an ordered list; the active step carries `aria-current="step"` and is the only one whose content is shown.</li>
          <li>Markers are decorative (`aria-hidden`): the step name is the accessible name, and completed steps are announced through their button's position in the list.</li>
          <li>Keyboard use is the native button's: Tab to a step, Enter or Space to move to it.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
