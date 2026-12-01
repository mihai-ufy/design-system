import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { StatusDot } from "../../../components/StatusDot";
import "./StatusDot.css";

const props = [["tone","\"neutral\" | \"info\" | \"success\" | \"warning\" | \"danger\"","\"neutral\"","Dot color."],["pulse","boolean","false","Animate to indicate live activity."],["label","string","-","Accessible name; hidden from assistive tech when omitted."]];

export default function StatusDotPage() {
  return (
    <PageShell title="StatusDot" section="Components">
      <div class="std">
        <p>StatusDot is a small colored dot that conveys state such as online, degraded or failing.</p>

        <h2>Tones</h2>
        <div class="std__row">
          <StatusDot tone="neutral" /><StatusDot tone="info" /><StatusDot tone="success" /><StatusDot tone="warning" /><StatusDot tone="danger" />
        </div>

        <h2>Pulse and text</h2>
        <div class="std__row">
          <span><StatusDot tone="success" pulse label="Online" /> Online</span>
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
          <li>Do pair it with a text label.</li>
          <li>Don&apos;t rely on color alone to convey status.</li>
          <li>Don&apos;t pulse many dots at once.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Without label it is aria-hidden; place visible text beside it.</li>
          <li>With label it has <code>role="img"</code>.</li>
          <li>Pulse is disabled under reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
