import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Phone } from "../../../components/Phone";
import "./Phone.css";

const props = [
  ["width", "number", "240", "Frame width in px; height follows a 9:19 ratio."],
  ["children", "JSX.Element", "-", "Screen content."],
  ["class", "string", "-", "Extra class names."],
];

export default function PhonePage() {
  return (
    <PageShell title="Phone" section="Components">
      <div class="phn">
        <p>Phone frames mobile content in a device outline.</p>
        <h2>Examples</h2>
        <div class="phn__row">
          <Phone>Mobile screen content</Phone>
          <Phone width={180}>Smaller</Phone>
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
          <li>Do use it to preview mobile layouts.</li>
          <li>Don't rely on the frame size for responsive testing.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The notch is decorative and hidden from assistive tech.</li>
          <li>Screen content is a normal scrollable region in the DOM order.</li>
        </ul>
      </div>
    </PageShell>
  );
}
