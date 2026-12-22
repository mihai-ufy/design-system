import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Field } from "../../../../packages/core/src/components/Field";

const props: PropRow[] = [
  ["label", "JSX.Element", "-", "Required. Visible label; its for attribute points at the control's id."],
  ["description", "JSX.Element", "-", "Muted text under the control; its id is in the control's aria-describedby."],
  ["error", "JSX.Element", "-", "Error message under the control, announced when it appears (role=\"alert\"); sets aria-invalid on the control and adds its id to aria-describedby, after the description's."],
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Label above the control, or in a column beside it (--ds-formfield-label-width, 10rem when unset)."],
  ["required", "boolean", "false", "Shows an asterisk after the label (hidden from assistive tech) and passes required to the control."],
  ["disabled", "boolean", "false", "Dims the label and passes disabled to the control."],
  ["id", "string", "generated", "Control id; the label's for attribute points to it, and the description and error ids are built from it."],
  ["children", "JSX.Element | (control) => JSX.Element", "-", "Render function receiving id, aria-describedby, aria-invalid, required, disabled to spread on the control. Plain nodes are rendered as given and not wired: give your control the Field's id."],
  ["class", "string", "-", "Added to the root's classes."],
  ["...rest", "div attributes", "-", "style, aria-label (names the group), data-* and so on go to the root div; id goes to the control, and role is always group."],
];

export default function FieldPage() {
  return (
    <PageShell title="Field" section="Components" description="Lays out a label, a control, a description and an error message, and wires their ids and ARIA attributes to any native control.">
      <Example align="stretch" code={`<Field label="Email" description="We never share it.">
  {(c) => <input class="ds-input" type="email" {...c} />}
</Field>`}>
        <Field label="Email" description="We never share it.">{(c) => <input class="ds-input" type="email" {...c} />}</Field>
      </Example>

      <Section title="Usage" description="TextField bundles an input with its own label; use Field to wrap a different control or lay the label out beside it.">
        <Code code={`import { Field } from "@neaguio/design-system";

<Field label="Name">{(c) => <input {...c} />}</Field>`} />
      </Section>

      <Section title="Error" description="An error marks the control invalid and is announced when it appears.">
        <Example align="stretch" code={`<Field label="Username" required error="That username is taken.">
  {(c) => <input class="ds-input" value="admin" {...c} />}
</Field>`}>
          <Field label="Username" required error="That username is taken.">{(c) => <input class="ds-input" value="admin" {...c} />}</Field>
        </Example>
      </Section>

      <Section title="Horizontal" description="Place the label beside the control.">
        <Example align="stretch" code={`<Field label="Name" orientation="horizontal" description="Shown on your profile.">
  {(c) => <input class="ds-input" {...c} />}
</Field>`}>
          <Field label="Name" orientation="horizontal" description="Shown on your profile.">{(c) => <input class="ds-input" {...c} />}</Field>
        </Example>
      </Section>

      <Section title="Long words" description="A long unbreakable word breaks inside the label, description and error, and the horizontal label gives up width first instead of crushing the control.">
        <Example align="stretch" code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Field label="Supercalifragilisticexpialidocious" orientation="horizontal" description="Supercalifragilisticexpialidocious" error="Supercalifragilisticexpialidocious">
    {(c) => <input class="ds-input" {...c} />}
  </Field>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Field label="Supercalifragilisticexpialidocious" orientation="horizontal" description="Supercalifragilisticexpialidocious" error="Supercalifragilisticexpialidocious">
              {(c) => <input class="ds-input" {...c} />}
            </Field>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Spread the render-function argument onto the control so the wiring works.", "Keep descriptions short and put corrective guidance in the error."]}
          dont={["Wrap TextField in Field; it already includes a label, hint and error."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The label uses <code>for</code> and the control's <code>id</code>, so clicking the label focuses the control.</li>
          <li><code>aria-describedby</code> lists the description and error ids; <code>aria-invalid="true"</code> is set when there is an error.</li>
          <li>The error has <code>role="alert"</code> so it is announced when it appears.</li>
          <li>The required marker is hidden from assistive tech; the control gets the native <code>required</code> attribute.</li>
          <li>All of this reaches the control only through the render function. Plain children are not wired, so give your control the Field's <code>id</code> for the label to point at it.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
