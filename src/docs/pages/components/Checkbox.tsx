import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Checkbox } from "../../../components/Checkbox";

const props: PropRow[] = [
  ["label", "JSX.Element", "required", "Visible label text."],
  ["description", "JSX.Element", "-", "Secondary text under the label."],
  ["checked", "boolean", "-", "Controlled checked state."],
  ["defaultChecked", "boolean", "false", "Initial state when uncontrolled."],
  ["indeterminate", "boolean", "false", "Shows a mixed state; takes visual precedence over checked."],
  ["disabled", "boolean", "false", "Prevents interaction and dims the control."],
  ["required", "boolean", "false", "Marks the field as required in forms."],
  ["invalid", "boolean", "false", "Shows the error style."],
  ["size", '"sm" | "md"', '"md"', "Control and label size."],
  ["name / value", "string", "-", "Form submission fields."],
  ["onChange", "(checked: boolean) => void", "-", "Called when the user toggles the checkbox."],
  ["class", "string", "-", "Class for the root element."],
  ["title", "string", "-", "Tooltip text for the whole control (title attribute on the root)."],
];

export default function CheckboxPage() {
  const [on, setOn] = createSignal(true);
  const [items, setItems] = createSignal([true, false, false]);
  const all = () => items().every(Boolean);
  const some = () => items().some(Boolean);
  const toggleAll = (v: boolean) => setItems(items().map(() => v));
  const toggle = (i: number, v: boolean) => setItems(items().map((x, j) => (j === i ? v : x)));

  return (
    <PageShell title="Checkbox" section="Components" description="Toggles an option on or off, or picks any number of options from a list. A native checkbox input underneath.">
      <Example minHeight={120} code={`const [on, setOn] = createSignal(true);

<Checkbox label="Subscribe to updates" checked={on()} onChange={setOn} />`}>
        <Checkbox label="Subscribe to updates" checked={on()} onChange={setOn} />
        <span>State: {on() ? "checked" : "unchecked"}</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { Checkbox } from "@neaguio/design-system";

<Checkbox label="Accept terms" name="terms" />`} />
      </Section>

      <Section title="Sizes">
        <Example minHeight={120} code={`<Checkbox size="sm" label="Small" defaultChecked />
<Checkbox size="md" label="Medium" defaultChecked />`}>
          <Checkbox size="sm" label="Small" defaultChecked />
          <Checkbox size="md" label="Medium" defaultChecked />
        </Example>
      </Section>

      <Section title="States" description="Unchecked, checked, indeterminate, disabled and invalid.">
        <Example code={`<Checkbox label="Unchecked" />
<Checkbox label="Checked" defaultChecked />
<Checkbox label="Indeterminate" indeterminate />
<Checkbox label="Disabled" disabled />
<Checkbox label="Disabled checked" disabled defaultChecked />
<Checkbox label="Invalid" invalid />`}>
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Indeterminate" indeterminate />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
          <Checkbox label="Invalid" invalid />
        </Example>
      </Section>

      <Section title="With description">
        <Example minHeight={120} code={`<Checkbox label="Email notifications" description="Receive a summary of activity once a day." />`}>
          <Checkbox label="Email notifications" description="Receive a summary of activity once a day." />
        </Example>
      </Section>

      <Section title="Indeterminate group" description="Use the indeterminate state for a parent checkbox when only some children are selected.">
        <Example layout="column" code={`<Checkbox
  label="Select all"
  checked={all()}
  indeterminate={some() && !all()}
  onChange={toggleAll}
/>
<For each={["Design", "Engineering", "Marketing"]}>{(n, i) => (
  <Checkbox label={n} checked={items()[i()]} onChange={(v) => toggle(i(), v)} />
)}</For>`}>
          <div style={{ display: "grid", gap: "var(--ds-space-3)", "justify-items": "start" }}>
            <Checkbox label="Select all" checked={all()} indeterminate={some() && !all()} onChange={toggleAll} />
            <For each={["Design", "Engineering", "Marketing"]}>{(n, i) => (
              <div style={{ "padding-inline-start": "var(--ds-space-6)" }}>
                <Checkbox label={n} checked={items()[i()]} onChange={(v) => toggle(i(), v)} />
              </div>
            )}</For>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use checkboxes for independent choices where several can be selected.", "Write labels that describe the option, not the action, e.g. \"Email notifications\"."]}
          dont={["Use a checkbox for an instant on/off setting; use a Switch.", "Use checkboxes for mutually exclusive options; use radios."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a native checkbox input, so Space toggles it and Tab moves focus.</li>
          <li>The label is associated with the input; clicking the label toggles the checkbox.</li>
          <li>Indeterminate is exposed to assistive tech as a mixed state.</li>
          <li>A visible focus ring appears on keyboard focus only.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
