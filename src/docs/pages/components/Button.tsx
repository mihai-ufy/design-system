import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button } from "../../../components/Button";

const props: PropRow[] = [
  ["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Visual emphasis."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Height and padding."],
  ["shape", '"square" | "pill" | "circle"', '"square"', "Corner style. Use circle for icon-only buttons."],
  ["loading", "boolean", "false", "Shows a spinner, sets aria-busy and disables the button."],
  ["prefix", "JSX.Element", "-", "Content before the label."],
  ["suffix", "JSX.Element", "-", "Content after the label."],
  ["fullWidth", "boolean", "false", "Fills the container width."],
  ["disabled", "boolean", "false", "Disables interaction."],
  ["type", "string", '"button"', "Native button type; set to submit inside forms."],
];

export default function ButtonPage() {
  return (
    <PageShell title="Button" section="Components" description="Triggers an action. Pick the variant by how important the action is, and keep one primary button per view.">
      <Example code={`<Button>Save changes</Button>`}>
        <Button>Save changes</Button>
      </Example>

      <Section title="Usage">
        <Code code={`import { Button } from "@mihai-ufy/design-system";

<Button variant="secondary" onClick={save}>Save</Button>`} />
      </Section>

      <Section title="Variants" description="Primary for the main action, secondary for the rest, ghost for low emphasis and danger for destructive actions.">
        <Example code={`<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Danger</Button>`}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </Example>
      </Section>

      <Section title="Sizes" description="Match the size to the density of the surrounding UI.">
        <Example code={`<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </Example>
      </Section>

      <Section title="Shapes" description={<>Use <code>circle</code> for icon-only buttons and give them an <code>aria-label</code>.</>}>
        <Example code={`<Button shape="square">Square</Button>
<Button shape="pill">Pill</Button>
<Button shape="circle" aria-label="Add">+</Button>`}>
          <Button shape="square">Square</Button>
          <Button shape="pill">Pill</Button>
          <Button shape="circle" aria-label="Add">+</Button>
        </Example>
      </Section>

      <Section title="Prefix and suffix" description="Place an icon before or after the label.">
        <Example code={`<Button prefix={<PlusIcon />}>New project</Button>
<Button variant="secondary" suffix={<ArrowIcon />}>Continue</Button>`}>
          <Button prefix={<span aria-hidden="true">+</span>}>New project</Button>
          <Button variant="secondary" suffix={<span aria-hidden="true">→</span>}>Continue</Button>
        </Example>
      </Section>

      <Section title="Loading" description={<><code>loading</code> shows a spinner and keeps the width stable while an action runs.</>}>
        <Example code={`<Button loading>Saving</Button>
<Button variant="secondary" loading>Loading</Button>`}>
          <Button loading>Saving</Button>
          <Button variant="secondary" loading>Loading</Button>
        </Example>
      </Section>

      <Section title="Disabled">
        <Example code={`<Button disabled>Disabled</Button>
<Button variant="secondary" disabled>Disabled</Button>`}>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>Disabled</Button>
        </Example>
      </Section>

      <Section title="Full width" description="Stretches to fill its container, for narrow forms and mobile sheets.">
        <Example align="stretch" code={`<Button fullWidth>Sign in</Button>`}>
          <div style={{ "max-width": "320px", margin: "0 auto", width: "100%" }}><Button fullWidth>Sign in</Button></div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use short, verb-led labels such as \"Save changes\".", "Use loading for async actions so the width stays stable."]}
          dont={["Place several primary buttons side by side.", "Use a button to navigate; use a link instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a native <code>button</code>, so Enter and Space activate it.</li>
          <li>A visible focus ring appears on keyboard focus.</li>
          <li>Icon-only buttons need an <code>aria-label</code>.</li>
          <li>Loading sets <code>aria-busy</code> and disables the button to prevent double submits.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Also accepts every native button attribute.">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
