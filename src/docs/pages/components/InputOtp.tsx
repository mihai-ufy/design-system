import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { InputOtp } from "../../../components/InputOtp";
import "./InputOtp.css";

const props = [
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
    <PageShell title="Input OTP" section="Components">
      <div class="otp">
        <p>Input OTP collects a one-time code across separate slots. It supports pasting a whole code, auto-advances as you type, and hints to browsers and phones to offer the code from an SMS.</p>

        <h2>Default</h2>
        <div class="otp__row"><InputOtp /></div>

        <h2>Controlled with onComplete</h2>
        <div class="otp__row">
          <InputOtp length={4} value={code()} onChange={setCode} onComplete={setDone} label="Verification code" />
          <span>Value: <code>{code() || "-"}</code> Completed: <code>{done() || "-"}</code></span>
        </div>

        <h2>Alphanumeric, invalid and disabled</h2>
        <div class="otp__row">
          <InputOtp length={5} type="text" defaultValue="A1B" />
          <InputOtp length={4} invalid defaultValue="12" />
          <InputOtp length={4} disabled defaultValue="1234" />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for short codes (4 to 8 characters) such as SMS or email verification.</li>
          <li>Do submit or verify in <code>onComplete</code> for a smooth flow.</li>
          <li>Don't use it for passwords or long free-form text.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Slots are wrapped in <code>role="group"</code> with an <code>aria-label</code>; each slot is labelled "Digit n of N" ("Character n of N" for <code>type="text"</code>).</li>
          <li>The group is a single Tab stop: only the slot where the next character goes is in the tab order.</li>
          <li>Tapping or clicking a slot past the first empty one moves focus to the first empty one, so the code never has gaps.</li>
          <li>The first slot has <code>autocomplete="one-time-code"</code> and <code>inputmode="numeric"</code> for OS code suggestions; the whole code can be autofilled into it.</li>
          <li>Autocorrect, autocapitalize and spellcheck are off so phone keyboards do not alter the code.</li>
          <li>Arrow keys move between filled slots; Backspace clears and steps back, including on Android keyboards.</li>
          <li>Slots shrink on narrow screens but stay at least 28px wide and 48px tall, above the 24px minimum target size.</li>
          <li><code>invalid</code> sets <code>aria-invalid</code> on every slot.</li>
        </ul>
      </div>
    </PageShell>
  );
}
