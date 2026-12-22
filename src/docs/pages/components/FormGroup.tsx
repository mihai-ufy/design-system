import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { FormGroup } from "../../../../packages/core/src/components/FormGroup";
import { Checkbox } from "../../../../packages/core/src/components/Checkbox";
import { Switch } from "../../../../packages/core/src/components/Switch";

const props: PropRow[] = [
  ["label", "JSX.Element", "-", "Group name, rendered as the fieldset's `<legend>`. Blank draws no legend."],
  ["hint", "JSX.Element", "-", "Muted helper text under the controls, linked with `aria-describedby`. Replaced by `error`."],
  ["error", "JSX.Element", "-", "Shown in place of the hint, with `role=\"alert\"` so it is announced. Blank draws no message."],
  ["row", "boolean", "false", "Controls in a wrapping row instead of a column. Only `true` counts."],
  ["disabled", "boolean", "false", "Native `disabled` on the fieldset: every descendant control disables with it. Only `true` counts."],
  ["children", "JSX.Element", "-", "The controls to group — typically `Checkbox` or `Switch` children, each with its own label. Blank children draw nothing."],
  ["id", "string", "generated", "Base id for the hint/error ids; a whitespace id reads as generated."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "fieldset attributes", "-", "Forwarded to the root `<fieldset>`; `data-*` and event handlers included."],
];

export default function FormGroupPage() {
  return (
    <PageShell title="Form group" section="Components" description="A group of same-kind controls under one name — a fieldset and legend, plus a hint or error — MUI's FormGroup, in this system.">
      <Example code={`<FormGroup label="Notifications" hint="We only send what you pick.">
  <Checkbox label="Daily digest" />
  <Checkbox label="Release notes" />
  <Checkbox label="Product tips" />
</FormGroup>`}>
        <FormGroup label="Notifications" hint="We only send what you pick.">
          <Checkbox label="Daily digest" defaultChecked />
          <Checkbox label="Release notes" />
          <Checkbox label="Product tips" />
        </FormGroup>
      </Example>

      <Section title="Usage">
        <Example code={`<FormGroup label="Display" row>
  <Switch label="Compact" />
  <Switch label="Reduce motion" />
</FormGroup>`}>
          <FormGroup label="Display" row>
            <Switch label="Compact" />
            <Switch label="Reduce motion" defaultChecked />
          </FormGroup>
        </Example>
        <p>The legend names the whole group for assistive tech and, in a form, the controls post as one named set. Use <code>row</code> for a short set of toggles that fit side by side; a long list stays a column. A single labelled control is <code>Field</code>, and an array-driven single choice is <code>Radio</code> — both already carry their own name.</p>
      </Section>

      <Section title="Error">
        <Example code={`<FormGroup label="Pick at least one" error="Choose at least one option.">
  <Checkbox label="Daily digest" />
  <Checkbox label="Release notes" />
</FormGroup>`}>
          <FormGroup label="Pick at least one" error="Choose at least one option.">
            <Checkbox label="Daily digest" />
            <Checkbox label="Release notes" />
          </FormGroup>
        </Example>
        <p>An <code>error</code> replaces the hint, is announced with <code>role="alert"</code> and marks the group invalid. <code>disabled</code> disables the whole fieldset at once, instead of each child.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Group controls that belong to one choice set under a single legend.", "Give every child its own label — the group names the set, not each control.", "Use row for a short set of toggles that fit side by side."]}
          dont={["Use a FormGroup for one control — use Field.", "Put unrelated controls in one group just to save a heading.", "Disable children one by one when the whole set is off — use the group disabled."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root is a native <code>fieldset</code> with a <code>legend</code>: the group is announced as a group, and each control keeps its own name.</li>
          <li>The hint and error are linked with <code>aria-describedby</code>; an error also gets <code>role="alert"</code> so it is announced when it appears.</li>
          <li><code>disabled</code> is the native fieldset attribute, so descendant controls leave the tab order with the group.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
