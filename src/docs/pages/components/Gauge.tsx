import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Gauge } from "../../../components/Gauge";
import "./Gauge.css";

const props = [["value","number","required","Value from 0 to max."],["max","number","100","Upper bound."],["tone","\"primary\" | \"success\" | \"danger\"","\"primary\"","Arc color."],["size","\"sm\" | \"md\" | \"lg\"","\"md\"","40px, 64px or 96px."],["label","string","\"Gauge\"","Accessible name."],["showValue","boolean","true","Show the value in the center."]];

export default function GaugePage() {
  return (
    <PageShell title="Gauge" section="Components">
      <div class="gau">
        <p>Gauge shows a single value within a range as a circular arc.</p>

        <h2>Values</h2>
        <div class="gau__row">
          <Gauge value={25} /><Gauge value={60} tone="success" /><Gauge value={92} tone="danger" />
        </div>

        <h2>Sizes</h2>
        <div class="gau__row">
          <Gauge size="sm" value={50} /><Gauge size="md" value={50} /><Gauge size="lg" value={50} />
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
          <li>Do use it for a single score or utilization figure.</li>
          <li>Do pick the tone to match meaning.</li>
          <li>Don&apos;t use it for task progress; use Progress.</li>
          <li>Don&apos;t rely on color alone; keep the number visible.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders <code>role="meter"</code> with aria-valuemin, aria-valuemax and aria-valuenow.</li>
          <li>Provide a label describing what is measured.</li>
          <li>The SVG is hidden from assistive tech.</li>
        </ul>
      </div>
    </PageShell>
  );
}
