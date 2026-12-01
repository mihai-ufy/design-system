import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Browser } from "../../../components/Browser";
import "./Browser.css";

const props = [
  ["url", "string", "-", "Address shown in the toolbar."],
  ["children", "JSX.Element", "-", "Window content."],
  ["class", "string", "-", "Extra class names."],
];

export default function BrowserPage() {
  return (
    <PageShell title="Browser" section="Components">
      <div class="brw">
        <p>Browser wraps content in a browser window frame for showing pages or screenshots.</p>
        <h2>Examples</h2>
        <Browser url="example.com/dashboard">Hello from inside the browser frame.</Browser>

        <h2>Without address</h2>
        <Browser>Content only.</Browser>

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
          <li>Do use it to present product pages or screenshots.</li>
          <li>Don't put critical interactive controls in it as if it were a real window.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The toolbar is decorative and hidden from assistive tech; content remains fully accessible.</li>
          <li>Pass your own <code>role</code> or <code>aria-label</code> to name the region if needed.</li>
        </ul>
      </div>
    </PageShell>
  );
}
