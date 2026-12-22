import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Label } from "../../../../packages/core/src/components/Label";
import "./Label.css";

const props: PropRow[] = [
  ["for", "string", "-", "Id of the control this label describes."],
  ["required", "boolean", "false", "Shows an asterisk (aria-hidden). Also set required on the control."],
  ["disabled", "boolean", "false", "Dims the label and shows a not-allowed cursor (data-disabled)."],
  ["class", "string", "-", "Extra class names."],
];

export default function LabelPage() {
  return (
    <PageShell title="Label" section="Components" description={<>A native <code>&lt;label&gt;</code> that names a form control.</>}>
      <Example layout="column" class="lbl__demo" code={`<Label for="email">Email</Label>
<input class="ds-input" id="email" type="text" placeholder="you@example.com" />`}>
        <Label for="lbl-email">Email</Label>
        <input class="ds-input" id="lbl-email" type="text" placeholder="you@example.com" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Label } from "@neaguio/design-system";

<Label for="name">Name</Label>
<input class="ds-input" id="name" />`} />
      </Section>

      <Section title="Required" description={<>Shows an asterisk; also set <code>required</code> on the control.</>}>
        <Example layout="column" class="lbl__demo" code={`<Label for="name" required>Full name</Label>
<input class="ds-input" id="name" type="text" required />`}>
          <Label for="lbl-name" required>Full name</Label>
          <input class="ds-input" id="lbl-name" type="text" required />
        </Example>
      </Section>

      <Section title="Wrapping the control" description="A label can wrap its control instead of using for. Text inputs, textareas and selects go on their own full-width row under the text; checkboxes and radios stay inline.">
        <Example layout="column" class="lbl__demo" code={`<Label required>
  Full name
  <input class="ds-input" type="text" required />
</Label>
<Label><input type="checkbox" /> Remember me</Label>`}>
          <Label required>
            Full name
            <input class="ds-input" type="text" required />
          </Label>
          <Label><input type="checkbox" /> Remember me</Label>
        </Example>
      </Section>

      <Section title="Disabled" description="The label dims when the control right after it is disabled.">
        <Example layout="column" class="lbl__demo" code={`<Label for="off">Disabled field</Label>
<input class="ds-input" id="off" type="text" disabled value="Cannot edit" />`}>
          <Label for="lbl-off">Disabled field</Label>
          <input class="ds-input" id="lbl-off" type="text" disabled value="Cannot edit" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host a long unbreakable label breaks inside the host instead of pushing past it, and a wrapped control still goes on its own row under the text.">
        <Example code={`<div style={{ width: "160px" }}>
  <Label required>https://billing.example.com/invoices/very-long-unbreakable-token-1234567890
    <input class="ds-input" type="text" required />
  </Label>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Label required>https://billing.example.com/invoices/very-long-unbreakable-token-1234567890
              <input class="ds-input" type="text" required />
            </Label>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Pair every input with a label via <code>for</code> and the input id.</>, "Place the label immediately before the control so peer-disabled styling applies."]}
          dont={["Use a label as a heading or for non-form text."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Native <code>for</code> association gives the control an accessible name and makes the label click-focus it.</li>
          <li>The required asterisk is <code>aria-hidden</code>; set <code>required</code> on the control so it is announced.</li>
          <li>Disabled styling is visual only; disable the control itself.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
