import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button, ButtonLink } from "../../../../packages/core/src/components/Button";
import { Icon } from "../../../../packages/icons/src/icons";

const props: PropRow[] = [
  ["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Visual emphasis. Any other value reads as \"primary\"."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Height (the shared control heights, so it lines up with fields), padding and, for lg, font size. Any other value reads as \"md\"."],
  ["shape", '"square" | "pill" | "circle"', '"square"', "Corner style. Use circle for icon-only buttons. Any other value reads as \"square\"."],
  ["loading", "boolean", "false", "Shows a spinner before the label, sets aria-busy and ignores presses. It stays focusable (aria-disabled), so a button that starts loading when pressed keeps focus. Only boolean true counts."],
  ["prefix", "JSX.Element", "-", "Content before the label."],
  ["suffix", "JSX.Element", "-", "Content after the label."],
  ["fullWidth", "boolean", "false", "Fills the container width. Only boolean true counts."],
  ["disabled", "boolean", "false", "Native disabled: ignores presses and leaves the tab order. Wins over loading and aria-disabled. Only boolean true counts."],
  ["aria-disabled", '"true" | "false"', "-", '"true": looks disabled and ignores presses (no onClick, no parent click handler, no form submit) but stays focusable. Use it for a button that runs out when pressed (a pager\'s Next on the last page), so focus is not dropped.'],
  ["type", '"button" | "submit" | "reset"', '"button"', "Native button type; set to submit inside forms. Any other value reads as \"button\"."],
  ["class", "string", "-", "Added to the button's own classes."],
];

const linkProps: PropRow[] = [
  ["href", "string", "-", "Link target (required). A blank or dangerous (javascript:, data:, vbscript:) href draws no href."],
  ["variant, size, shape, prefix, suffix, fullWidth", "-", "-", "As on Button."],
  ["target", "string", "-", "Native target; \"_blank\" gets rel=\"noopener noreferrer\" unless rel is set."],
];

export default function ButtonPage() {
  return (
    <PageShell title="Button" section="Components" description="Triggers an action. Pick the variant by how important the action is, and keep one primary button per view.">
      <Example code={`<Button>Save changes</Button>`}>
        <Button>Save changes</Button>
      </Example>

      <Section title="Usage">
        <Code code={`import { Button } from "@neaguio/design-system";

const save = () => console.log("Saved");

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
        <Example code={`<Button prefix={<Icon name="plus" />}>New project</Button>
<Button variant="secondary" suffix={<Icon name="arrow-right" />}>Continue</Button>`}>
          <Button prefix={<Icon name="plus" />}>New project</Button>
          <Button variant="secondary" suffix={<Icon name="arrow-right" />}>Continue</Button>
        </Example>
      </Section>

      <Section title="Loading" description={<><code>loading</code> adds a spinner before the label and ignores presses while an action runs; the button keeps focus. The label stays, so the button gets wider.</>}>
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

      <Section title="Long labels" description="A long unbreakable label wraps inside the button instead of pushing it past a narrow container.">
        <Example code={`<div style={{ "max-width": "200px" }}>
  <Button fullWidth>https://subdomain.example-domain.com/api/v1/save-changes-now</Button>
</div>`}>
          <div style={{ "max-width": "200px" }}><Button fullWidth>https://subdomain.example-domain.com/api/v1/save-changes-now</Button></div>
        </Example>
      </Section>

      <Section title="Links that look like buttons" description={<><code>ButtonLink</code> renders an <code>&lt;a href&gt;</code> with the same variants, sizes, shapes and affixes, for navigation styled as a button. Give icon-only links an <code>aria-label</code>.</>}>
        <Example code={`<ButtonLink href="#/getting-started/installation">Get started</ButtonLink>
<ButtonLink href="#/components/button" variant="secondary">Browse components</ButtonLink>
<ButtonLink href="https://github.com" target="_blank" variant="ghost" shape="circle" aria-label="GitHub" prefix={<Icon name="external-link" />} />`}>
          <ButtonLink href="#/getting-started/installation">Get started</ButtonLink>
          <ButtonLink href="#/components/button" variant="secondary">Browse components</ButtonLink>
          <ButtonLink href="https://github.com" target="_blank" variant="ghost" shape="circle" aria-label="GitHub" prefix={<Icon name="external-link" />} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use short, verb-led labels such as \"Save changes\".", "Use loading for async actions so they can't be started twice."]}
          dont={["Place several primary buttons side by side.", "Use a Button to navigate; use ButtonLink or a plain link instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a native <code>button</code>, so Enter and Space activate it.</li>
          <li>A visible focus ring appears on keyboard focus.</li>
          <li>Icon-only buttons need an <code>aria-label</code>.</li>
          <li>Loading sets <code>aria-busy</code> and <code>aria-disabled</code> and ignores presses, so an action can't be submitted twice; unlike <code>disabled</code>, the button stays focusable, so pressing a button that starts loading keeps focus.</li>
          <li><code>disabled</code> takes the button out of the tab order. <code>aria-disabled="true"</code> keeps it focusable and ignores presses, for a button that disables itself when pressed.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Also accepts every native button attribute.">
        <PropsTable rows={props} />
      </Section>

      <Section title="ButtonLink" description="Also accepts every native anchor attribute.">
        <PropsTable rows={linkProps} />
      </Section>
    </PageShell>
  );
}
