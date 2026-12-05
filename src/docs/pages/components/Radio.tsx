import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Radio } from "../../../components/Radio";
import "./Radio.css";

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro", description: "Unlimited projects" },
  { value: "team", label: "Team", disabled: true },
];

const props: PropRow[] = [
  ["options", "RadioOption[]", "-", "Required. Items with value, label, optional description and disabled."],
  ["label", "JSX.Element", "-", "Group label and accessible name."],
  ["hint", "JSX.Element", "-", "Helper text."],
  ["error", "JSX.Element", "-", "Error text; also marks the group invalid."],
  ["value", "string", "-", "Controlled selection."],
  ["defaultValue", "string", "-", "Initial selection."],
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Layout of the options."],
  ["size", '"sm" | "md"', '"md"', "Control and text size."],
  ["disabled", "boolean", "false", "Disables the whole group."],
  ["required", "boolean", "false", "Marks the group required."],
  ["name", "string", "generated", "Form field name."],
  ["class", "string", "-", "Extra class names."],
  ["onChange", "(value: string) => void", "-", "Called when the selection changes."],
];

export default function RadioPage() {
  const [plan, setPlan] = createSignal("pro");
  return (
    <PageShell title="Radio" section="Components" description="Lets people choose exactly one option from a short list; options are native radio inputs, so they post with forms.">
      <Example code={`const [plan, setPlan] = createSignal("pro");

<Radio
  label="Plan"
  options={plans}
  value={plan()}
  onChange={setPlan}
  hint={\`Selected: \${plan()}\`}
/>`}>
        <Radio label="Plan" options={plans} value={plan()} onChange={setPlan} hint={`Selected: ${plan()}`} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Radio } from "@neaguio/design-system";

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro", description: "Unlimited projects" },
];

<Radio label="Plan" options={plans} defaultValue="free" />`} />
      </Section>

      <Section title="Horizontal and small" description={<>Use <code>orientation</code> and <code>size</code> for compact choices.</>}>
        <Example code={`<Radio label="Density" size="sm" orientation="horizontal" defaultValue="a"
  options={[
    { value: "a", label: "Compact" },
    { value: "b", label: "Cozy" },
    { value: "c", label: "Roomy" },
  ]} />`}>
          <Radio label="Density" size="sm" orientation="horizontal" defaultValue="a"
            options={[{ value: "a", label: "Compact" }, { value: "b", label: "Cozy" }, { value: "c", label: "Roomy" }]} />
        </Example>
      </Section>

      <Section title="Error and disabled" description={<><code>error</code> marks the group invalid; <code>disabled</code> applies to every option.</>}>
        <Example class="rad__row" code={`<Radio label="Required choice" error="Choose one option." options={plans} />
<Radio label="Locked" disabled defaultValue="free" options={plans} />`}>
          <Radio label="Required choice" error="Choose one option." options={plans} />
          <Radio label="Locked" disabled defaultValue="free" options={plans} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Preselect the safest or most common option.", "Use it for two to six mutually exclusive choices."]}
          dont={["Use it for on/off settings; use Switch or Checkbox.", "Use it for long lists; use Select."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Rendered as <code>role="radiogroup"</code> labelled by the group label.</li>
          <li>Arrow keys move and select; Tab enters and leaves the group (native behavior).</li>
          <li>Errors and hints are linked with <code>aria-describedby</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
