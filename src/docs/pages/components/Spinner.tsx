import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Spinner } from "../../../../packages/core/src/components/Spinner";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Spinner.css";

const props: PropRow[] = [
  ["size", '"sm" | "md" | "lg"', '"md"', "14px, 20px or 32px. Any other value reads as \"md\"."],
  ["color", '"muted" | "primary" | "current"', '"muted"', "current inherits the surrounding text color. Any other value reads as \"muted\"."],
  ["label", "string", '"Loading"', "Accessible name announced by screen readers. A blank name reads as \"Loading\"; a direct aria-label names it when label is blank."],
  ["value", "number", "-", "Determinate progress, 0–100 (CircularProgress). Presence switches to a track with a fixed arc and a percentage label; clamped to 0–100, NaN reads as 0. Omit for indeterminate."],
  ["showValue", "boolean", "true", "Show the percentage label beside the ring in determinate mode. Only an explicit `false` hides it; never drawn in indeterminate mode."],
  ["class", "string", "-", "Extra class names."],
];

export default function SpinnerPage() {
  return (
    <PageShell title="Spinner" section="Components" description="Indicates that something is loading and its duration is unknown; prefer a skeleton for content layout.">
      <Example code={`<Spinner />`}>
        <Spinner />
      </Example>

      <Section title="Usage">
        <Code code={`import { Spinner } from "@neaguio/design-system";

<Spinner size="sm" label="Saving" />`} />
      </Section>

      <Section title="Sizes">
        <Example code={`<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />`}>
          <Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" />
        </Example>
      </Section>

      <Section title="Colors" description={<><code>current</code> inherits the surrounding text color.</>}>
        <Example code={`<Spinner />
<Spinner color="primary" />
<span style={{ color: "crimson" }}><Spinner color="current" /></span>`}>
          <Spinner /><Spinner color="primary" /><span class="spn__danger"><Spinner color="current" /></span>
        </Example>
      </Section>

      <Section title="Determinate" description={<>Pass a <code>value</code> (0–100) for known progress (CircularProgress): the ring stops rotating, draws a track and a fixed arc, and shows the percentage beside it. Omit <code>value</code> for the indeterminate spinner.</>}>
        <Example code={`<Spinner value={40} />
<Spinner value={75} size="lg" color="primary" label="Uploading" />
<Spinner value={12} showValue={false} />`}>
          <Spinner value={40} /><Spinner value={75} size="lg" color="primary" label="Uploading" /><Spinner value={12} showValue={false} />
        </Example>
      </Section>

      <Section title="With text" description={<>Pair a small spinner with a status line. For buttons, use Button's <code>loading</code> prop instead.</>}>
        <Example code={`<Spinner size="sm" label="Loading results" />
<span aria-hidden="true">Loading results…</span>

<Button loading>Saving</Button>`}>
          <span class="spn__text"><Spinner size="sm" label="Loading results" /><span aria-hidden="true">Loading results…</span></span>
          <Button loading>Saving</Button>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show a spinner for waits of roughly one second or more.", "Pair it with text when the action is not obvious."]}
          dont={["Use the indeterminate spinner for known progress; pass `value` instead, or use a `Progress` bar for a wider field.", "Stack many spinners on one screen."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders with <code>role="status"</code> and an <code>aria-label</code>; customize it with <code>label</code>.</li>
          <li>The SVG is hidden from assistive tech.</li>
          <li>With <code>value</code> the root is <code>role="progressbar"</code> with <code>aria-valuenow</code> in 0–100; the visible percentage is decorative (<code>aria-hidden</code>), so the value is announced once.</li>
          <li>With <code>prefers-reduced-motion: reduce</code> the rotation slows to a gentle 3s turn rather than stopping, so loading remains visible.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
