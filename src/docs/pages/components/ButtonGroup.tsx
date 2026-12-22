import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ButtonGroup, ButtonGroupSeparator } from "../../../../packages/core/src/components/ButtonGroup";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout direction; merges borders and radii along that axis. Any other value reads as \"horizontal\"."],
  ["label", "string", "-", "Accessible name, rendered as aria-label."],
  ["class", "string", "-", "Extra class names."],
  ["ButtonGroupSeparator orientation", '"horizontal" | "vertical"', "group", "Direction of the divider line; defaults to the enclosing group's (vertical in a horizontal group, horizontal in a vertical one)."],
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
        <Code code={`import { Button, ButtonGroup } from "@neaguio/design-system";

<ButtonGroup label="View">
  <Button variant="secondary">List</Button>
  <Button variant="secondary">Grid</Button>
</ButtonGroup>`} />
      </Section>

      <Section title="Vertical" description={<>Set <code>orientation="vertical"</code> to stack the buttons. A separator with no orientation divides along the group, so it is a horizontal line here.</>}>
        <Example code={`<ButtonGroup orientation="vertical" label="Zoom">
  <Button variant="secondary">Zoom in</Button>
  <ButtonGroupSeparator />
  <Button variant="secondary">Zoom out</Button>
</ButtonGroup>`}>
          <ButtonGroup orientation="vertical" label="Zoom">
            <Button variant="secondary">Zoom in</Button>
            <ButtonGroupSeparator />
            <Button variant="secondary">Zoom out</Button>
          </ButtonGroup>
        </Example>
      </Section>

      <Section title="Long labels" description="A long unbreakable label wraps and breaks inside its button instead of pushing the group past a narrow container.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <ButtonGroup label="Text style">
    <Button variant="secondary">SupercalifragilisticexpialidociousInternationalization</Button>
    <Button variant="secondary">Center</Button>
    <Button variant="secondary">Right</Button>
  </ButtonGroup>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <ButtonGroup label="Text style">
              <Button variant="secondary">SupercalifragilisticexpialidociousInternationalization</Button>
              <Button variant="secondary">Center</Button>
              <Button variant="secondary">Right</Button>
            </ButtonGroup>
          </div>
        </Example>
      </Section>

      <Section title="With separator" description="Use a separator between adjacent buttons with the same variant if borders would blur. Buttons next to a separator keep their own corners and border, so the divider stays visible between them.">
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
          <li>The focused or hovered button is raised so its outline is not clipped by neighbours, without lifting it out of the seam.</li>
          <li>The separator uses <code>role="separator"</code> with <code>aria-orientation</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
