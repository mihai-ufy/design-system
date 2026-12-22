import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Switch } from "../../../../packages/core/src/components/Switch";

const props: PropRow[] = [
  ["label", "JSX.Element", "-", "Required. Visible label in a <label for>, also the accessible name; clicking it toggles the switch."],
  ["checked", "boolean", "-", "Controlled state: a press only calls onChange, and the input keeps this value until you update it. Only boolean true/false count; any other value reads as uncontrolled."],
  ["defaultChecked", "boolean", "false", "Initial state when uncontrolled, and the state a form reset returns to. Only boolean true counts."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Track, thumb and label text size. Any other value reads as \"md\"."],
  ["disabled", "boolean", "false", "Disables the input (it leaves the tab order) and dims the whole control. Only boolean true counts."],
  ["name", "string", "-", "Form field name: the form posts name=on while the switch is on, nothing while it is off. A blank name draws no name attribute."],
  ["onChange", "(checked: boolean) => void", "-", "Called with the new state when the user toggles the switch, and when a form reset changes an uncontrolled one. Only a function counts."],
  ["class", "string", "-", "Class for the root element."],
  ["title", "string", "-", "Tooltip text for the whole control (title attribute on the root). A blank title draws no attribute."],
];

export default function SwitchPage() {
  const [on, setOn] = createSignal(false);
  return (
    <PageShell title="Switch" section="Components" description="Toggles a single setting between on and off, taking effect immediately.">
      <Example layout="column" code={`const [on, setOn] = createSignal(false);

<Switch label="Notifications" checked={on()} onChange={setOn} />
<span>State: <code>{on() ? "on" : "off"}</code></span>`}>
        <Switch label="Notifications" checked={on()} onChange={setOn} />
        <span>State: <code>{on() ? "on" : "off"}</code></span>
      </Example>

      <Section title="Usage">
        <Code code={`import { Switch } from "@neaguio/design-system";

<Switch label="Notifications" name="notifications" defaultChecked onChange={(checked) => console.log(checked)} />`} />
      </Section>

      <Section title="Sizes">
        <Example code={`<Switch size="sm" label="Size sm" defaultChecked />
<Switch size="md" label="Size md" defaultChecked />
<Switch size="lg" label="Size lg" defaultChecked />`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => <Switch size={s} label={`Size ${s}`} defaultChecked />}</For>
        </Example>
      </Section>

      <Section title="Long labels" description="A long unbreakable label breaks inside a narrow container instead of pushing the track past it.">
        <Example code={`<div style={{ "max-width": "200px" }}>
  <Switch label="SupercalifragilisticexpialidociousInternationalization" />
</div>`}>
          <div style={{ "max-width": "200px" }}>
            <Switch label="SupercalifragilisticexpialidociousInternationalization" />
          </div>
        </Example>
      </Section>

      <Section title="States" description="Off, on, and both disabled.">
        <Example code={`<Switch label="Off" />
<Switch label="On" defaultChecked />
<Switch label="Disabled off" disabled />
<Switch label="Disabled on" disabled defaultChecked />`}>
          <Switch label="Off" />
          <Switch label="On" defaultChecked />
          <Switch label="Disabled off" disabled />
          <Switch label="Disabled on" disabled defaultChecked />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use for settings that apply instantly, such as enabling notifications.", "Write labels that name the setting, not the action."]}
          dont={["Use a switch when changes need a Save button or submit step; use a checkbox instead.", "Flip the label text when the state changes."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a native checkbox input with <code>role="switch"</code>; Space toggles it.</li>
          <li>The label is associated with the input, and clicking it toggles the switch.</li>
          <li>A visible focus ring appears on keyboard focus only.</li>
          <li>State is conveyed by position and color, and exposed to assistive tech through the input's native checked state (no <code>aria-checked</code> needed).</li>
          <li>Disabled switches are removed from the tab order.</li>
        </ul>
      </Section>

      <Section title="API reference" description="A native checkbox input with role=switch, so keyboard, form and screen reader support come from the browser.">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
