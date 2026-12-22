import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { TextField } from "../../../../packages/core/src/components/TextField";
import { Icon } from "../../../../packages/icons/src/icons";
import "./TextField.css";

const props: PropRow[] = [
  ["label", "string", "-", "Visible label, linked to the input. Required unless you pass aria-label or aria-labelledby."],
  ["aria-label / aria-labelledby", "string", "-", "Accessible name when there is no visible label; one of label, aria-label or aria-labelledby is required."],
  ["hint", "string", "-", "Helper text shown below the field. A blank or non-string value draws nothing."],
  ["error", "string", "-", "Error message; marks the field invalid and replaces the hint. A blank or non-string value draws nothing and does not replace the hint."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Control height and font size. Any other value reads as \"md\"."],
  ["prefix", "JSX.Element", "-", "Content before the input, such as an icon or https://."],
  ["suffix", "JSX.Element", "-", "Content after the input, such as a unit or .com."],
  ["disabled", "boolean", "false", "Prevents interaction. Only boolean true counts."],
  ["class", "string", "-", "Extra class on the root wrapper, not the input."],
  ["...input attrs", "InputHTMLAttributes", "-", "type, value, placeholder, onInput, etc. are passed to the input."],
];

export default function TextFieldPage() {
  const [value, setValue] = createSignal("");
  return (
    <PageShell title="Text field" section="Components" description="Lets people enter and edit a single line of text.">
      <Example class="tf__hero" code={`const [value, setValue] = createSignal("");

<TextField label="Name" placeholder="Ada Lovelace" value={value()}
  onInput={(e) => setValue(e.currentTarget.value)}
  hint={\`\${value().length} characters\`} />`}>
        <TextField label="Name" placeholder="Ada Lovelace" value={value()} onInput={(e) => setValue(e.currentTarget.value)} hint={`${value().length} characters`} />
      </Example>

      <Section title="Usage">
        <Code code={`import { TextField } from "@neaguio/design-system";

<TextField label="Email" type="email" hint="We never share your email." />`} />
      </Section>

      <Section title="Sizes">
        <Example class="tf__demo" align="stretch" code={`<TextField label="Small" size="sm" placeholder="sm" />
<TextField label="Medium" size="md" placeholder="md" />
<TextField label="Large" size="lg" placeholder="lg" />`}>
          <TextField label="Small" size="sm" placeholder="sm" />
          <TextField label="Medium" size="md" placeholder="md" />
          <TextField label="Large" size="lg" placeholder="lg" />
        </Example>
      </Section>

      <Section title="Prefix and suffix" description="Add context such as a protocol, unit or icon around the input.">
        <Example class="tf__demo" align="stretch" code={`<TextField label="Website" prefix="https://" suffix=".com" placeholder="example" />
<TextField label="Search" prefix={<Icon name="search" />} placeholder="Search…" type="search" />
<TextField label="Price" prefix="$" suffix="USD" placeholder="0.00" inputmode="decimal" />`}>
          <TextField label="Website" prefix="https://" suffix=".com" placeholder="example" />
          <TextField label="Search" prefix={<Icon name="search" />} placeholder="Search…" type="search" />
          <TextField label="Price" prefix="$" suffix="USD" placeholder="0.00" inputmode="decimal" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the label, hint and error break long unbreakable words inside the field, and the affixes give up width instead of squeezing the input or pushing the page sideways.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <TextField label="Supercalifragilisticexpialidocious" prefix="https://" suffix=".com" placeholder="example" hint="Supercalifragilisticexpialidocious" />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <TextField label="Supercalifragilisticexpialidocious" prefix="https://" suffix=".com" placeholder="example" hint="Supercalifragilisticexpialidocious" />
          </div>
        </Example>
      </Section>

      <Section title="States" description="Hint, error and disabled.">
        <Example class="tf__demo" align="stretch" code={`<TextField label="With hint" hint="We never share your email." type="email" />
<TextField label="Error" error="Enter a valid email." value="nope" type="email" />
<TextField label="Disabled" disabled value="acme-prod" />`}>
          <TextField label="With hint" hint="We never share your email." type="email" />
          <TextField label="Error" error="Enter a valid email." value="nope" type="email" />
          <TextField label="Disabled" disabled value="acme-prod" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use a clear label and put format examples in the hint. Say how to fix errors."]}
          dont={["Use placeholder text as the only label, or show errors like \"Invalid input\"."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The label is associated through <code>for</code>/<code>id</code>; the id is generated if omitted.</li>
          <li>Hint and error text are linked with <code>aria-describedby</code>; errors set <code>aria-invalid</code>.</li>
          <li>The whole control shows a focus ring while the input has focus (<code>:focus-within</code>).</li>
          <li>Prefix and suffix are visual; if they carry meaning, include it in the label.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
