import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea, InputGroupText, InputGroupButton } from "../../../../packages/core/src/components/InputGroup";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { lock } from "@neaguio/design-system-icons/glyphs";

const groupProps: PropRow[] = [
  ["disabled", "boolean", "false", "Disables the InputGroupInput, InputGroupTextarea and InputGroupButton inside (not other controls) and dims the group. Only boolean `true` counts."],
  ["invalid", "boolean", "false", 'Danger border and focus ring; sets aria-invalid="true" on the InputGroupInput and InputGroupTextarea inside, in place of their own. Only boolean `true` counts.'],
  ["role", "string", '"group"', "Replaces the group role."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes (aria-label…) go on the <div>."],
];
const addonProps: PropRow[] = [
  ["align", '"start" | "end"', '"start"', "Side of the control the addon sits on. With a textarea, addons are full-width rows instead: start above it, end below. Any other value reads as \"start\"."],
  ["onClick", "(e: MouseEvent) => void", "-", "Runs on every click in the addon. A click that isn't on a button, link, input or textarea inside first focuses the group's first input or textarea."],
  ["disablePointerEvents", "boolean", "false", "The addon receives no pointer events: no focus and no onClick, and clicks pass through it. For decorative icons or text that must not steal focus. Only boolean `true` counts."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the <div>."],
];
const partProps: PropRow[] = [
  ["InputGroupInput / InputGroupTextarea", "native attributes", "-", 'Borderless control that fills the group (the textarea is at least 64px tall and resizes vertically). Disabled when it or the group is; aria-invalid="true" when the group is invalid, otherwise its own.'],
  ["InputGroupText", "span attributes", "-", "Muted text, such as a prefix, unit or character count: on one line, breaking inside the addon only when the group is too narrow."],
  ["InputGroupButton", "ButtonProps", 'variant "ghost", size "sm"', "Compact Button for use inside an addon; disabled when it or the group is. Unknown `variant`/`size` read as \"ghost\"/\"sm\" (not Button's defaults)."],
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

      <Section title="Decorative adornment" description="A purely decorative icon or prefix should not steal focus: `disablePointerEvents` makes the addon receive no pointer events, so clicks pass through it instead of focusing the control.">
        <Example align="stretch" code={`<InputGroup aria-label="Password">
  <InputGroupInput type="password" placeholder="Password" aria-label="Password" />
  <InputGroupAddon align="end" disablePointerEvents>
    <Icon name="lock" fallback={lock} />
  </InputGroupAddon>
</InputGroup>`}>
          <InputGroup aria-label="Password">
            <InputGroupInput type="password" placeholder="Password" aria-label="Password" />
            <InputGroupAddon align="end" disablePointerEvents>
              <Icon name="lock" fallback={lock} />
            </InputGroupAddon>
          </InputGroup>
        </Example>
      </Section>

      <Section title="Textarea" description="Works with a textarea, for example to show a character count. Addons become full-width rows: start above the text, end below.">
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

      <Section title="Long addons" description="A long unbreakable prefix or suffix breaks inside the addon instead of pushing the control past a narrow container.">
        <Example code={`<div style={{ "max-width": "200px" }}>
  <InputGroup aria-label="Endpoint">
    <InputGroupAddon><InputGroupText>https://subdomain.example-domain.com/api/v1/</InputGroupText></InputGroupAddon>
    <InputGroupInput placeholder="key" aria-label="Key" />
    <InputGroupAddon align="end"><InputGroupText>.example-domain.com</InputGroupText></InputGroupAddon>
  </InputGroup>
</div>`}>
          <div style={{ "max-width": "200px" }}>
            <InputGroup aria-label="Endpoint">
              <InputGroupAddon><InputGroupText>https://subdomain.example-domain.com/api/v1/</InputGroupText></InputGroupAddon>
              <InputGroupInput placeholder="key" aria-label="Key" />
              <InputGroupAddon align="end"><InputGroupText>.example-domain.com</InputGroupText></InputGroupAddon>
            </InputGroup>
          </div>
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
          <li>The input and textarea draw no outline of their own: the group shows the focus ring (<code>:focus-within</code>) while anything inside it has focus.</li>
          <li>Icon-only <code>InputGroupButton</code> needs an <code>aria-label</code>.</li>
          <li>Invalid sets <code>aria-invalid="true"</code> on the input or textarea; disabled sets the native <code>disabled</code> attribute on it and on each <code>InputGroupButton</code>, which takes them out of the tab order.</li>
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
