import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { MobileStepper } from "../../../../packages/core/src/components/MobileStepper";

const props: PropRow[] = [
  ["steps", "number", "-", "Number of steps. Non-numbers read as 0, non-integers floor, negatives clamp to 0; 0 steps draw nothing."],
  ["activeStep", "number", "-", "Active step index (controlled). Non-numbers read as 0; out-of-range values clamp to the first/last step."],
  ["defaultActiveStep", "number", "0", "Initially active step when uncontrolled. Cleaned the same way as `activeStep`."],
  ["variant", '"dots" | "text" | "progress"', '"dots"', "One dot per step, a visible \"n of steps\" text, or a progress bar with that text. Any other value reads as \"dots\"."],
  ["backButton", "JSX.Element", "-", "Replacement for the default Back button, rendered as-is. Only content draws it; boundary disabling is yours."],
  ["nextButton", "JSX.Element", "-", "Replacement for the default Next button, rendered as-is. Only content draws it; boundary disabling is yours."],
  ["onBack", "() => void", "-", "Called when Back is pressed, also when controlled, after `onChange`. Only a function counts."],
  ["onNext", "() => void", "-", "Called when Next is pressed, also when controlled, after `onChange`. Only a function counts."],
  ["onChange", "(activeStep: number) => void", "-", "Called with the new active index when Back or Next is pressed, also when controlled. Only a function counts."],
  ["disabled", "boolean", "false", "Only boolean `true` counts: the default Back/Next buttons are disabled. Custom buttons are rendered as-is."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and `aria-*` included."],
];

function Controlled() {
  const [step, setStep] = createSignal(0);
  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "var(--ds-space-2)", "align-items": "stretch" }}>
      <MobileStepper steps={4} variant="text" activeStep={step()} onChange={setStep} />
      <p style={{ margin: 0 }}>Current step: <strong>{step() + 1} of 4</strong></p>
    </div>
  );
}

export default function MobileStepperPage() {
  return (
    <PageShell title="Mobile stepper" section="Components" description="A compact stepper for narrow hosts: Back and Next around dots, a text count or a progress bar — MUI's MobileStepper, in this system.">
      <Example code={`<MobileStepper steps={4} defaultActiveStep={0} onChange={(step) => save(step)} />`}>
        <MobileStepper steps={4} />
      </Example>

      <Section title="Usage">
        <Example code={`import { MobileStepper } from "@neaguio/design-system";

<MobileStepper steps={4} defaultActiveStep={0} onChange={(step) => save(step)} />`}>
          <Controlled />
        </Example>
        <p>The default Back button is disabled on the first step and Next on the last, so the active index only ever moves one step at a time. Pass <code>activeStep</code> to control it from outside; without it, the stepper keeps its own index from <code>defaultActiveStep</code>.</p>
      </Section>

      <Section title="Variants">
        <Example code={`<MobileStepper steps={4} variant="dots" defaultActiveStep={1} />
<MobileStepper steps={4} variant="text" defaultActiveStep={1} />
<MobileStepper steps={4} variant="progress" defaultActiveStep={1} />`}>
          <div style={{ display: "flex", "flex-direction": "column", gap: "var(--ds-space-4)", width: "100%", "max-width": "420px" }}>
            <MobileStepper steps={4} variant="dots" defaultActiveStep={1} />
            <MobileStepper steps={4} variant="text" defaultActiveStep={1} />
            <MobileStepper steps={4} variant="progress" defaultActiveStep={1} />
          </div>
        </Example>
        <p>With dots the step is spoken for screen readers ("Step 2 of 4") while staying visual on screen; text and progress show the count openly, and the progress bar carries a <code>progressbar</code> role.</p>
      </Section>

      <Section title="Custom buttons">
        <Example code={`<MobileStepper steps={3}
  backButton={<button type="button" disabled>← Previous</button>}
  nextButton={<button type="button">Continue →</button>} />`}>
          <MobileStepper steps={3} backButton={<button type="button" disabled style={{ height: "var(--ds-control-height-md)" }}>← Previous</button>} nextButton={<button type="button" style={{ height: "var(--ds-control-height-md)" }}>Continue →</button>} />
        </Example>
        <p>A custom button replaces the default wholesale: it is rendered as-is, so disabling it at the boundaries and moving the step are yours. Uncontrolled, the indicator will not move on its own.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it in narrow hosts — phones, dialogs, cards — where Stepper's labelled markers would crowd out.", "Keep `steps` small and let Back/Next move one step at a time."]}
          dont={["Use it for labelled steps with descriptions or active-step content; that is Stepper's job.", "Replace the default buttons and forget to disable them at the ends."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Back is disabled on the first step and Next on the last, so no press can leave the range.</li>
          <li>Dots are decorative; the current step is announced as "Step n of steps". The progress variant exposes the same as a <code>progressbar</code>.</li>
          <li>The default arrows mirror in RTL; custom buttons keep their own direction.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
