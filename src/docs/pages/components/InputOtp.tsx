import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { InputOtp } from "../../../components/InputOtp";

const props: PropRow[] = [
  ["length", "number", "6", "Number of slots."],
  ["value", "string", "-", "Controlled value."],
  ["defaultValue", "string", '""', "Initial value when uncontrolled."],
  ["onChange", "(value: string) => void", "-", "Called on every change."],
  ["onComplete", "(value: string) => void", "-", "Called once when all slots are filled."],
  ["type", '"number" | "text"', '"number"', "number accepts digits only; text accepts letters and digits."],
  ["disabled", "boolean", "false", "Disables all slots."],
  ["invalid", "boolean", "false", "Marks the slots as invalid."],
  ["name", "string", "-", "Adds a hidden input so the value is submitted with a form."],
  ["label", "string", '"One-time code"', "Accessible name of the group."],
  ["class", "string", "-", "Extra class names."],
];

export default function InputOtpPage() {
  const [code, setCode] = createSignal("");
  const [done, setDone] = createSignal("");
  return (
    <PageShell title="Input OTP" section="Components" description="Collects a one-time code across separate slots, with paste support, auto-advance and SMS code suggestions.">
      <Example code={`<InputOtp />`}>
        <InputOtp />
      </Example>

      <Section title="Usage">
        <Code code={`import { InputOtp } from "@mihai-ufy/design-system";

<InputOtp length={6} onComplete={(code) => verify(code)} />`} />
      </Section>

      <Section title="Controlled with onComplete" description="onChange fires on every edit; onComplete fires once when all slots are filled.">
        <Example layout="column" code={`const [code, setCode] = createSignal("");

<InputOtp
  length={4}
  value={code()}
  onChange={setCode}
  onComplete={(code) => verify(code)}
  label="Verification code"
/>`}>
          <InputOtp length={4} value={code()} onChange={setCode} onComplete={setDone} label="Verification code" />
          <span>Value: <code>{code() || "-"}</code> Completed: <code>{done() || "-"}</code></span>
        </Example>
      </Section>

      <Section title="Alphanumeric, invalid and disabled" description={<>Use <code>type="text"</code> to accept letters as well as digits.</>}>
        <Example layout="column" code={`<InputOtp length={5} type="text" defaultValue="A1B" />
<InputOtp length={4} invalid defaultValue="12" />
<InputOtp length={4} disabled defaultValue="1234" />`}>
          <InputOtp length={5} type="text" defaultValue="A1B" />
          <InputOtp length={4} invalid defaultValue="12" />
          <InputOtp length={4} disabled defaultValue="1234" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for short codes (4 to 8 characters) such as SMS or email verification.", <>Submit or verify in <code>onComplete</code> for a smooth flow.</>]}
          dont={["Use it for passwords or long free-form text."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Slots are wrapped in <code>role="group"</code> with an <code>aria-label</code>; each slot is labelled "Digit n of N" ("Character n of N" for <code>type="text"</code>).</li>
          <li>The group is a single Tab stop: only the slot where the next character goes is in the tab order.</li>
          <li>Tapping or clicking a slot past the first empty one moves focus to the first empty one, so the code never has gaps.</li>
          <li>The first slot has <code>autocomplete="one-time-code"</code> and <code>inputmode="numeric"</code> (<code>"text"</code> for <code>type="text"</code>) for OS code suggestions; the whole code can be autofilled into it.</li>
          <li>Autocorrect, autocapitalize and spellcheck are off so phone keyboards do not alter the code.</li>
          <li>Arrow keys move between filled slots; Backspace clears and steps back, including on Android keyboards.</li>
          <li>Slots shrink on narrow screens but stay at least 28px wide and 48px tall, above the 24px minimum target size.</li>
          <li><code>invalid</code> sets <code>aria-invalid</code> on every slot.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
