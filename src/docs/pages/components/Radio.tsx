import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Radio } from "../../../../packages/core/src/components/Radio";
import "./Radio.css";

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro", description: "Unlimited projects" },
  { value: "team", label: "Team", disabled: true },
];

const props: PropRow[] = [
  ["options", "RadioOption[]", "-", "Required. The choices: value, label, an optional description (smaller text under the label) and disabled (that option only)."],
  ["label", "JSX.Element", "-", "Group label and accessible name. There is no aria-label prop, so give every group a label."],
  ["hint", "JSX.Element", "-", "Helper text under the options."],
  ["error", "JSX.Element", "-", "Error text in place of the hint; marks the group invalid and gives the unchecked circles a danger border."],
  ["value", "string", "-", "Controlled selection."],
  ["defaultValue", "string", '""', "Initial selection when uncontrolled; \"\" selects nothing."],
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Stack the options, or put them in a wrapping row."],
  ["size", '"sm" | "md"', '"md"', "Control and text size."],
  ["disabled", "boolean", "false", "Disables the whole group."],
  ["required", "boolean", "false", "Sets aria-required on the group and required on every input."],
  ["name", "string", "generated", "Form field name. It also prefixes the label and hint/error ids, so keep it unique on the page."],
  ["class", "string", "-", "Extra class names on the root."],
  ["onChange", "(value: string) => void", "-", "Called with the option's value when the user picks a different option."],
];

export default function RadioPage() {
  const [plan, setPlan] = createSignal("pro");
  return (
    <PageShell title="Radio" section="Components" description="Lets people choose exactly one option from a short list; options are native radio inputs, so they post with forms.">
      <Example code={`const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro", description: "Unlimited projects" },
  { value: "team", label: "Team", disabled: true },
];
const [plan, setPlan] = createSignal("pro");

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

      <Section title="Long labels" description="A long unbreakable label or description breaks inside a narrow container instead of pushing the circle past it.">
        <Example code={`<div style={{ "max-width": "200px" }}>
  <Radio label="Plan" defaultValue="x" options={[
    { value: "x", label: "SupercalifragilisticexpialidociousInternationalization", description: "Pneumonoultramicroscopicsilicovolcanoconiosis" },
    { value: "y", label: "Short" },
  ]} />
</div>`}>
          <div style={{ "max-width": "200px" }}>
            <Radio label="Plan" defaultValue="x" options={[
              { value: "x", label: "SupercalifragilisticexpialidociousInternationalization", description: "Pneumonoultramicroscopicsilicovolcanoconiosis" },
              { value: "y", label: "Short" },
            ]} />
          </div>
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
          <li>Rendered as <code>role="radiogroup"</code> labelled by the group label (<code>aria-labelledby</code>); without <code>label</code> the group has no name.</li>
          <li>Arrow keys move and select, skipping disabled options; Tab enters and leaves the group (native behavior).</li>
          <li>Errors and hints are linked with <code>aria-describedby</code>; <code>error</code> sets <code>aria-invalid</code> and <code>required</code> sets <code>aria-required</code> on the group.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
