import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea, InputGroupText, InputGroupButton } from "../../../components/InputGroup";

const groupProps: PropRow[] = [
  ["disabled", "boolean", "false", "Disables the contained controls and dims the group."],
  ["invalid", "boolean", "false", "Danger border and ring; sets aria-invalid on contained input/textarea."],
  ["class", "string", "-", "Extra class names."],
];
const addonProps: PropRow[] = [
  ["align", '"start" | "end"', '"start"', "Side of the control the addon sits on. Clicking it focuses the control."],
];
const partProps: PropRow[] = [
  ["InputGroupInput / InputGroupTextarea", "native attributes", "-", "Borderless control that fills the group."],
  ["InputGroupText", "span attributes", "-", "Muted static text such as a prefix, unit or character count."],
  ["InputGroupButton", "ButtonProps", 'variant "ghost", size "sm"', "Compact button for use inside an addon."],
];

export default function InputGroupPage() {
  const [text, setText] = createSignal("");
  return (
    <PageShell title="Input group" section="Components" description="Combines an input or textarea with text, icons and buttons in one bordered field with a shared focus ring.">
      <Example align="stretch" code={`<InputGroup aria-label="Website">
  <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
  <InputGroupInput placeholder="example" aria-label="Domain" />
  <InputGroupAddon align="end"><InputGroupText>.com</InputGroupText></InputGroupAddon>
</InputGroup>`}>
        <InputGroup aria-label="Website">
          <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
          <InputGroupInput placeholder="example" aria-label="Domain" />
          <InputGroupAddon align="end"><InputGroupText>.com</InputGroupText></InputGroupAddon>
        </InputGroup>
      </Example>

      <Section title="Usage">
        <Code code={`import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@neaguio/design-system";

<InputGroup>
  <InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
  <InputGroupInput aria-label="Amount" />
</InputGroup>`} />
      </Section>

      <Section title="With button" description="Put a compact button inside an end addon for inline actions.">
        <Example align="stretch" code={`<InputGroup aria-label="Search">
  <InputGroupInput placeholder="Search..." aria-label="Search" />
  <InputGroupAddon align="end"><InputGroupButton>Search</InputGroupButton></InputGroupAddon>
</InputGroup>`}>
          <InputGroup aria-label="Search">
            <InputGroupInput placeholder="Search..." aria-label="Search" />
            <InputGroupAddon align="end"><InputGroupButton>Search</InputGroupButton></InputGroupAddon>
          </InputGroup>
        </Example>
      </Section>

      <Section title="Textarea" description="Works with a textarea, for example to show a character count.">
        <Example align="stretch" code={`const [text, setText] = createSignal("");

<InputGroup aria-label="Message">
  <InputGroupTextarea placeholder="Write a message" aria-label="Message" maxlength={280} onInput={(e) => setText(e.currentTarget.value)} />
  <InputGroupAddon align="end"><InputGroupText>{text().length} / 280</InputGroupText></InputGroupAddon>
</InputGroup>`}>
          <InputGroup aria-label="Message">
            <InputGroupTextarea placeholder="Write a message" aria-label="Message" maxlength={280} onInput={(e) => setText(e.currentTarget.value)} />
            <InputGroupAddon align="end"><InputGroupText>{text().length} / 280</InputGroupText></InputGroupAddon>
          </InputGroup>
        </Example>
      </Section>

      <Section title="States" description="Invalid and disabled apply to the whole group.">
        <Example align="stretch" layout="column" code={`<InputGroup invalid>
  <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
  <InputGroupInput aria-label="Invalid username" value="bad name" />
</InputGroup>
<InputGroup disabled>
  <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
  <InputGroupInput aria-label="Disabled username" value="locked" />
</InputGroup>`}>
          <InputGroup invalid>
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput aria-label="Invalid username" value="bad name" />
          </InputGroup>
          <InputGroup disabled>
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput aria-label="Disabled username" value="locked" />
          </InputGroup>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for units, protocols, currency symbols, and inline actions like copy or search.", "Give the control a label (aria-label or an associated label)."]}
          dont={["Put long forms or multiple inputs into one group."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root has <code>role="group"</code>; give it an <code>aria-label</code> when it needs a name.</li>
          <li>Focus ring appears on the group via <code>:focus-within</code>, so keyboard focus is always visible.</li>
          <li>Icon-only <code>InputGroupButton</code> needs an <code>aria-label</code>.</li>
          <li>Invalid state sets <code>aria-invalid</code> on the control; disabled sets the native disabled attribute.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="InputGroup" description="The bordered container.">
          <PropsTable rows={groupProps} />
        </SubSection>
        <SubSection title="InputGroupAddon" description="Holds text, icons or a button beside the control.">
          <PropsTable rows={addonProps} />
        </SubSection>
        <SubSection title="Other parts" description="Each also accepts its native attributes and class.">
          <PropsTable rows={partProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
