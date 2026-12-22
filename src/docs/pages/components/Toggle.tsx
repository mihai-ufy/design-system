import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Toggle } from "../../../../packages/core/src/components/Toggle";

const props: PropRow[] = [
  ["pressed", "boolean", "-", "Pressed state; setting it makes the toggle controlled."],
  ["defaultPressed", "boolean", "false", "Initial state when uncontrolled."],
  ["variant", '"default" | "outline"', '"default"', "Outline adds a border."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Height and padding; sm and lg also set the font size (md inherits it)."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["onChange", "(pressed: boolean) => void", "-", "Called with the new state on each press, also when controlled."],
  ["onClick", "button click handler", "-", "Runs before the state flips; preventDefault() doesn't stop the toggle."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "button attributes", "-", 'Forwarded to the button (aria-label, title and so on); type defaults to "button".'],
];

export default function TogglePage() {
  const [bold, setBold] = createSignal(false);
  return (
    <PageShell title="Toggle" section="Components" description="A button that stays pressed, for formatting or view options that apply immediately; use Switch for a setting.">
      <Example code={`const [bold, setBold] = createSignal(false);

<Toggle pressed={bold()} onChange={setBold} aria-label="Bold"><b>B</b></Toggle>
<span>Bold is <code>{bold() ? "on" : "off"}</code></span>`}>
        <Toggle pressed={bold()} onChange={setBold} aria-label="Bold"><b>B</b></Toggle>
        <span>Bold is <code>{bold() ? "on" : "off"}</code></span>
      </Example>

      <Section title="Usage">
        <Code code={`import { Toggle } from "@neaguio/design-system";

<Toggle defaultPressed aria-label="Italic"><i>I</i></Toggle>`} />
      </Section>

      <Section title="Variants and sizes" description="Outline adds a border; size sets the height.">
        <Example code={`<Toggle size="sm" defaultPressed>sm</Toggle>
<Toggle size="md" defaultPressed>md</Toggle>
<Toggle size="lg" defaultPressed>lg</Toggle>
<Toggle variant="outline">Outline</Toggle>
<Toggle variant="outline" defaultPressed>Outline on</Toggle>`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => <Toggle size={s} defaultPressed>{s}</Toggle>}</For>
          <Toggle variant="outline">Outline</Toggle>
          <Toggle variant="outline" defaultPressed>Outline on</Toggle>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A long unbreakable label breaks inside the toggle instead of pushing past a narrow host; sizes sit on the shared control heights (32, 40 and 48px) beside other controls.">
        <Example code={`<div style={{ width: "200px" }}>
  <Toggle defaultPressed>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Toggle>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Toggle defaultPressed>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Toggle>
          </div>
        </Example>
      </Section>

      <Section title="Disabled">
        <Example code={`<Toggle disabled>Disabled</Toggle>
<Toggle disabled defaultPressed>On</Toggle>`}>
          <Toggle disabled>Disabled</Toggle>
          <Toggle disabled defaultPressed>On</Toggle>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep the label constant; the pressed style conveys state.", <>Add <code>aria-label</code> for icon-only toggles.</>]}
          dont={["Change the label to the opposite action (\"Mute\" to \"Unmute\").", "Use it for settings in a form; use Switch or Checkbox."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a <code>button</code> with <code>aria-pressed</code>.</li>
          <li>Space and Enter toggle it; focus ring is visible on keyboard focus.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
