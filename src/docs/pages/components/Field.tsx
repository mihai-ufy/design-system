import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Field } from "../../../components/Field";
import "./Field.css";

const props = [
  ["label", "JSX.Element", "-", "Visible label, associated with the control."],
  ["description", "JSX.Element", "-", "Helper text; referenced by aria-describedby."],
  ["error", "JSX.Element", "-", "Error message; sets aria-invalid on the control and is announced."],
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Label above or beside the control."],
  ["required", "boolean", "false", "Shows a marker and passes required to the control."],
  ["disabled", "boolean", "false", "Dims the label and passes disabled to the control."],
  ["id", "string", "generated", "Control id; the label's for attribute points to it."],
  ["children", "JSX.Element | (control) => JSX.Element", "-", "Render function receiving id, aria-describedby, aria-invalid, required, disabled to spread on the control."],
  ["class", "string", "-", "Extra class names."],
];

export default function FieldPage() {
  return (
    <PageShell title="Field" section="Components">
      <div class="fld">
        <p>Field lays out a label, a control, a description and an error message, and wires ids and ARIA attributes to the control. It works with any native input, select or textarea. TextField bundles an input with its own label; use Field when you need to wrap a different control or lay out the label beside it.</p>

        <h2>Basic</h2>
        <div class="fld__box">
          <Field label="Email" description="We never share it.">{(c) => <input class="ds-input" type="email" {...c} />}</Field>
        </div>

        <h2>Error</h2>
        <div class="fld__box">
          <Field label="Username" required error="That username is taken.">{(c) => <input class="ds-input" value="admin" {...c} />}</Field>
        </div>

        <h2>Horizontal</h2>
        <div class="fld__box">
          <Field label="Name" orientation="horizontal" description="Shown on your profile.">{(c) => <input class="ds-input" {...c} />}</Field>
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
          <li>Do spread the render-function argument onto the control so the wiring works.</li>
          <li>Do keep descriptions short and put corrective guidance in the error.</li>
          <li>Don't wrap TextField in Field; it already includes a label, hint and error.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The label uses <code>for</code> and the control's <code>id</code>, so clicking the label focuses the control.</li>
          <li><code>aria-describedby</code> lists the description and error ids; <code>aria-invalid="true"</code> is set when there is an error.</li>
          <li>The error has <code>role="alert"</code> so it is announced when it appears.</li>
          <li>The required marker is hidden from assistive tech; the control gets the native <code>required</code> attribute.</li>
        </ul>
      </div>
    </PageShell>
  );
}
