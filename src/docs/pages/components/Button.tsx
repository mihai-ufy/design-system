import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button, ButtonLink } from "../../../components/Button";
import { Icon } from "../../../icons";

const props: PropRow[] = [
  ["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Visual emphasis."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Height and padding."],
  ["shape", '"square" | "pill" | "circle"', '"square"', "Corner style. Use circle for icon-only buttons."],
  ["loading", "boolean", "false", "Shows a spinner, sets aria-busy and ignores presses. It stays focusable (aria-disabled), so a button that starts loading when pressed keeps focus."],
  ["prefix", "JSX.Element", "-", "Content before the label."],
  ["suffix", "JSX.Element", "-", "Content after the label."],
  ["fullWidth", "boolean", "false", "Fills the container width."],
  ["disabled", "boolean", "false", "Disables interaction."],
  ["aria-disabled", '"true" | "false"', "-", '"true": looks disabled and ignores presses but stays focusable. Use it for a button that runs out when pressed (a pager\'s Next on the last page), so focus is not dropped.'],
  ["type", "string", '"button"', "Native button type; set to submit inside forms."],
];

const linkProps: PropRow[] = [
  ["href", "string", "-", "Link target (required)."],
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
          do={["Use short, verb-led labels such as \"Save changes\".", "Use loading for async actions so the width stays stable."]}
          dont={["Place several primary buttons side by side.", "Use a Button to navigate; use ButtonLink or a plain link instead."]}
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

      <Section title="ButtonLink" description="Also accepts every native anchor attribute.">
        <PropsTable rows={linkProps} />
      </Section>
    </PageShell>
  );
}
