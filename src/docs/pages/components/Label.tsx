import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Label } from "../../../components/Label";
import "./Label.css";

const props = [
  ["for", "string", "-", "Id of the control this label describes."],
  ["required", "boolean", "false", "Shows an asterisk (aria-hidden). Also set required on the control."],
  ["disabled", "boolean", "false", "Dims the label and shows a not-allowed cursor (data-disabled)."],
  ["class", "string", "-", "Extra class names."],
];

export default function LabelPage() {
  return (
    <PageShell title="Label" section="Components">
      <div class="lbl">
        <p>Label is a native <code>&lt;label&gt;</code> that names a form control.</p>

        <h2>Default</h2>
        <div class="lbl__box">
          <Label for="lbl-email">Email</Label>
          <input id="lbl-email" type="text" placeholder="you@example.com" />
        </div>

        <h2>Required</h2>
        <div class="lbl__box">
          <Label for="lbl-name" required>Full name</Label>
          <input id="lbl-name" type="text" required />
        </div>

        <h2>Disabled (peer)</h2>
        <div class="lbl__box">
          <Label for="lbl-off">Disabled field</Label>
          <input id="lbl-off" type="text" disabled value="Cannot edit" />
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
          <li>Do pair every input with a label via <code>for</code> and the input id.</li>
          <li>Do place the label immediately before the control so peer-disabled styling applies.</li>
          <li>Don't use a label as a heading or for non-form text.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Native <code>for</code> association gives the control an accessible name and makes the label click-focus it.</li>
          <li>The required asterisk is <code>aria-hidden</code>; set <code>required</code> on the control so it is announced.</li>
          <li>Disabled styling is visual only; disable the control itself.</li>
        </ul>
      </div>
    </PageShell>
  );
}
