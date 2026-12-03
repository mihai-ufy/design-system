import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Switch } from "../../../components/Switch";

const props: PropRow[] = [
  ["label", "JSX.Element", "-", "Required. Visible label, also the accessible name."],
  ["checked", "boolean", "-", "Controlled state."],
  ["defaultChecked", "boolean", "false", "Initial state when uncontrolled."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Track and thumb size."],
  ["disabled", "boolean", "false", "Prevents interaction and dims the control."],
  ["name", "string", "-", "Form field name for the hidden input."],
  ["onChange", "(checked: boolean) => void", "-", "Called when the user toggles the switch."],
  ["class", "string", "-", "Class for the root element."],
  ["title", "string", "-", "Tooltip text for the whole control (title attribute on the root)."],
];

export default function SwitchPage() {
  const [on, setOn] = createSignal(false);
  return (
    <PageShell title="Switch" section="Components" description="Toggles a single setting between on and off, taking effect immediately.">
      <Example layout="column" code={`const [on, setOn] = createSignal(false);

<Switch label="Notifications" checked={on()} onChange={setOn} />
<span>State: {on() ? "on" : "off"}</span>`}>
        <Switch label="Notifications" checked={on()} onChange={setOn} />
        <span>State: <code>{on() ? "on" : "off"}</code></span>
      </Example>

      <Section title="Usage">
        <Code code={`import { Switch } from "@neaguio/design-system";

<Switch label="Notifications" defaultChecked onChange={(checked) => …} />`} />
      </Section>

      <Section title="Sizes">
        <Example code={`<Switch size="sm" label="Size sm" defaultChecked />
<Switch size="md" label="Size md" defaultChecked />
<Switch size="lg" label="Size lg" defaultChecked />`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => <Switch size={s} label={`Size ${s}`} defaultChecked />}</For>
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
          <li>State is conveyed by position and color, and exposed to assistive tech via <code>aria-checked</code>.</li>
          <li>Disabled switches are removed from the tab order.</li>
        </ul>
      </Section>

      <Section title="API reference" description="A native checkbox input with role=switch, so keyboard, form and screen reader support come from the browser.">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
