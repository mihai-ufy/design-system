import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Capacity } from "../../../components/Capacity";
import "./Capacity.css";

const props = [["value","number","required","Used amount."],["max","number","100","Total capacity."],["segments","number","10","Number of segments."],["label","string","\"Capacity\"","Accessible name."]];

export default function CapacityPage() {
  return (
    <PageShell title="Capacity" section="Components">
      <div class="cap">
        <p>Capacity shows how much of a limited resource is used, as a row of segments. Color shifts at 70% and 90%.</p>

        <h2>Levels</h2>
        <div class="cap__row">
          <Capacity value={30} /><Capacity value={75} /><Capacity value={95} />
        </div>

        <h2>Custom segments</h2>
        <div class="cap__row">
          <Capacity value={3} max={5} segments={5} label="Seats used" />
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
          <li>Do use it for quotas and limits.</li>
          <li>Do label what the capacity measures.</li>
          <li>Don&apos;t use it for progress over time.</li>
          <li>Don&apos;t use too many segments; ten is plenty.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders <code>role="meter"</code> with value attributes.</li>
          <li>Color changes are supplemental; the value is exposed to assistive tech.</li>
        </ul>
      </div>
    </PageShell>
  );
}
