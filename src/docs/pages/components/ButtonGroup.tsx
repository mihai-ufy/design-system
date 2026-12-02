import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ButtonGroup, ButtonGroupSeparator } from "../../../components/ButtonGroup";
import { Button } from "../../../components/Button";

const props: PropRow[] = [
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout direction; merges borders and radii along that axis."],
  ["label", "string", "-", "Accessible name, rendered as aria-label."],
  ["class", "string", "-", "Extra class names."],
  ["ButtonGroupSeparator orientation", '"horizontal" | "vertical"', '"vertical"', "Direction of the divider line."],
];

export default function ButtonGroupPage() {
  return (
    <PageShell title="Button group" section="Components" description="Joins closely related buttons into one control, merging borders and corner radii.">
      <Example code={`<ButtonGroup label="Text alignment">
  <Button variant="secondary">Left</Button>
  <Button variant="secondary">Center</Button>
  <Button variant="secondary">Right</Button>
</ButtonGroup>`}>
        <ButtonGroup label="Text alignment">
          <Button variant="secondary">Left</Button>
          <Button variant="secondary">Center</Button>
          <Button variant="secondary">Right</Button>
        </ButtonGroup>
      </Example>

      <Section title="Usage">
        <Code code={`import { ButtonGroup, ButtonGroupSeparator } from "@mihai-ufy/design-system";

<ButtonGroup label="View">
  <Button variant="secondary">List</Button>
  <Button variant="secondary">Grid</Button>
</ButtonGroup>`} />
      </Section>

      <Section title="Vertical" description={<>Set <code>orientation="vertical"</code> to stack the buttons.</>}>
        <Example code={`<ButtonGroup orientation="vertical" label="Zoom">
  <Button variant="secondary">Zoom in</Button>
  <Button variant="secondary">Zoom out</Button>
</ButtonGroup>`}>
          <ButtonGroup orientation="vertical" label="Zoom">
            <Button variant="secondary">Zoom in</Button>
            <Button variant="secondary">Zoom out</Button>
          </ButtonGroup>
        </Example>
      </Section>

      <Section title="With separator" description="Use a separator between adjacent buttons with the same variant if borders would blur.">
        <Example code={`<ButtonGroup label="Actions">
  <Button variant="secondary">Save</Button>
  <ButtonGroupSeparator />
  <Button variant="secondary">Save as</Button>
</ButtonGroup>`}>
          <ButtonGroup label="Actions">
            <Button variant="secondary">Save</Button>
            <ButtonGroupSeparator />
            <Button variant="secondary">Save as</Button>
          </ButtonGroup>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Group actions that belong together, such as alignment or view options.", <>Give the group a <code>label</code> when its purpose is not obvious.</>]}
          dont={["Group unrelated actions; use spacing instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders <code>role="group"</code>; <code>label</code> sets its accessible name.</li>
          <li>Each button stays an individually focusable control in DOM order.</li>
          <li>The focused or hovered button is raised so its outline is not clipped by neighbours.</li>
          <li>The separator uses <code>role="separator"</code> with <code>aria-orientation</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
