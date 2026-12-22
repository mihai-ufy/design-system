import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { InputOtp } from "../../../../packages/core/src/components/InputOtp";

const props: PropRow[] = [
  ["length", "number", "6", "Number of slots. A non-finite, non-numeric or sub-1 length reads as 6; fractions round down."],
  ["value", "string", "-", "Controlled value. A finite number coerces to its digits; anything else reads as empty."],
  ["defaultValue", "string", '""', "Initial value when uncontrolled. A finite number coerces to its digits; anything else reads as empty."],
  ["onChange", "(value: string) => void", "-", "Called with the new value on every edit, also when controlled. Only a function counts."],
  ["onComplete", "(value: string) => void", "-", "Called each time the code becomes complete (every slot filled), so again after a cleared slot is refilled. Only a function counts."],
  ["type", '"number" | "text"', '"number"', "number accepts digits only; text accepts ASCII letters and digits. Other typed, pasted or initial characters are dropped, and a value longer than length is cut to it. Any other value reads as \"number\"."],
  ["disabled", "boolean", "false", "Disables all slots. Only boolean `true` counts."],
  ["invalid", "boolean", "false", "Sets aria-invalid on every slot and shows a danger border. Only boolean `true` counts."],
  ["name", "string", "-", "Adds a hidden input so the value is submitted with a form. A blank or non-string name draws no hidden input."],
  ["label", "string", '"One-time code"', "Accessible name of the group. A blank or non-string name reads as the default; a direct aria-label names the group when label is blank or absent."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "id, style, data-* and so on go to the group's root div."],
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
        <Code code={`import { InputOtp } from "@neaguio/design-system";

<InputOtp length={6} onComplete={(code) => verify(code)} />`} />
      </Section>

      <Section title="Controlled with onComplete" description="onChange fires on every edit; onComplete fires each time the code becomes complete.">
        <Example layout="column" code={`const [code, setCode] = createSignal("");
const [done, setDone] = createSignal("");

<InputOtp
  length={4}
  value={code()}
  onChange={setCode}
  onComplete={setDone}
  label="Verification code"
/>
<span>Value: <code>{code() || "-"}</code> Completed: <code>{done() || "-"}</code></span>`}>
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

      <Section title="Narrow containers" description="Slots shrink to share a narrow host instead of pushing past it, so an 8-digit code fits a 200px container.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <InputOtp length={8} defaultValue="12345678" />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <InputOtp length={8} defaultValue="12345678" />
          </div>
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
          <li>Every slot has <code>inputmode="numeric"</code> (<code>"text"</code> for <code>type="text"</code>); the first also has <code>autocomplete="one-time-code"</code> for OS code suggestions, and the whole code can be autofilled into it.</li>
          <li>Autocorrect, autocapitalize and spellcheck are off so phone keyboards do not alter the code.</li>
          <li>Arrow keys move between the filled slots and the first empty one; Home and End jump to the first slot and to where input goes next. Backspace clears the focused slot, or, on an empty slot, clears the one before and moves there; Delete clears the focused slot. Keyboards that report Backspace only as an input (some Android ones) clear a filled slot but don't step back.</li>
          <li>Slots shrink below their 40px size on narrow screens instead of overflowing, and stay 48px tall.</li>
          <li><code>invalid</code> sets <code>aria-invalid</code> on every slot.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
