import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Checkbox.css";

const props = [
  ["label", "JSX.Element", "required", "Visible label, rendered next to the box."],
  ["checked", "boolean", "false", "Controlled checked state."],
  ["indeterminate", "boolean", "false", "Mixed state for a parent of partly selected children."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["error", "string", "-", "Error message; sets aria-invalid and is linked with aria-describedby."],
  ["hint", "string", "-", "Helper text under the label."],
  ["onChange", "(checked: boolean) => void", "-", "Called when the user toggles the box."],
  ["...JSX.InputHTMLAttributes", "native", "-", "name, value, id, required, form, etc. go to the native input."],
];

function Box(p: { on?: boolean; mixed?: boolean; focus?: boolean; error?: boolean; label: string; disabled?: boolean }) {
  return (
    <span class={`cb__row${p.disabled ? " cb__row--disabled" : ""}`}>
      <span class={`cb__box${p.on || p.mixed ? " cb__box--on" : ""}${p.focus ? " cb__box--focus" : ""}${p.error ? " cb__box--error" : ""}`} aria-hidden="true">
        {p.mixed ? "−" : p.on ? "✓" : ""}
      </span>
      {p.label}
    </span>
  );
}

export default function CheckboxPage() {
  return (
    <PageShell title="Checkbox" section="Components">
      <div class="cb">
        <div class="cb__notice">
          <p><strong>Planned, not yet implemented.</strong> Checkbox is listed as planned in the registry and is not exported from the library yet. Everything below is a proposal, and the examples are static mockups.</p>
        </div>

        <p>A checkbox lets people make a boolean choice or select any number of options from a list. The value is submitted with the form.</p>

        <h2>Anatomy</h2>
        <ul>
          <li><strong>Box</strong>: a 16px square using <code>--ds-radius-sm</code> and a <code>--ds-border</code> outline.</li>
          <li><strong>Indicator</strong>: a check or dash shown on a <code>--ds-primary</code> fill.</li>
          <li><strong>Label</strong>: required text; clicking it toggles the box.</li>
          <li><strong>Hint and error</strong>: optional text below the label.</li>
        </ul>

        <h2>States (mockup)</h2>
        <div class="cb__demo">
          <Box label="Unchecked" />
          <Box on label="Checked" />
          <Box mixed label="Indeterminate" />
          <Box focus label="Focused" />
          <Box error label="Error" />
          <Box disabled label="Disabled" />
          <Box disabled on label="Disabled checked" />
        </div>

        <h2>Group (mockup)</h2>
        <div class="cb__demo">
          <div class="cb__group" role="group" aria-label="Notifications">
            <span class="cb__legend">Notify me about</span>
            <Box on label="Comments" />
            <Box label="Mentions" />
            <Box on label="Releases" />
          </div>
        </div>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Proposed usage</h2>
        <pre><code>{`<Checkbox label="I agree to the terms" name="terms" required />`}</code></pre>

        <h2>Guidance</h2>
        <div class="cb__cols">
          <div class="cb__do">
            <strong>Do</strong>
            <ul>
              <li>Use for multi-select lists and for agreements submitted with a form.</li>
              <li>Write labels that read as a true or false statement.</li>
              <li>Use the indeterminate state for a select-all parent.</li>
            </ul>
          </div>
          <div class="cb__dont">
            <strong>Don't</strong>
            <ul>
              <li>Use for a setting that applies instantly; use Switch.</li>
              <li>Use for choosing exactly one option from a few; use a radio group.</li>
              <li>Leave a box without a visible label.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility expectations</h2>
        <ul>
          <li>Render a native <code>input type="checkbox"</code> so keyboard, form and screen reader behavior come for free.</li>
          <li>Space toggles the box. Tab moves between boxes.</li>
          <li>The label is associated with the input, and the whole label is clickable.</li>
          <li>Indeterminate is set through the DOM property, and announced as mixed.</li>
          <li>Errors use <code>aria-invalid</code> and <code>aria-describedby</code>; do not rely on color alone.</li>
          <li>Related boxes sit in a <code>fieldset</code> with a <code>legend</code> or a labelled <code>role="group"</code>.</li>
          <li>Keep a visible focus ring using <code>--ds-focus</code> and a hit area of at least 24px.</li>
        </ul>
      </div>
    </PageShell>
  );
}
