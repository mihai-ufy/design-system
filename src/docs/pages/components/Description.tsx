import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Description } from "../../../components/Description";
import "./Description.css";

const props = [
  ["title", "JSX.Element", "-", "Label of the field."],
  ["hint", "JSX.Element", "-", "Extra help shown in a tooltip beside the title."],
  ["children", "JSX.Element", "-", "The description content."],
  ["class", "string", "-", "Extra class names."],
];

export default function DescriptionPage() {
  return (
    <PageShell title="Description" section="Components">
      <div class="dsc">
        <p>Description pairs a label with its value or explanatory text, optionally with a hint tooltip.</p>

        <h2>Default</h2>
        <div class="dsc__row">
          <Description title="Region">Frankfurt (fra1)</Description>
          <Description title="Build time" hint="Total time spent building, excluding the queue.">42 seconds</Description>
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
          <li>Do keep titles to one or two words.</li>
          <li>Do put long explanations in <code>hint</code>.</li>
          <li>Don't put essential information only in the hint.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The hint trigger is focusable and labelled "More information"; the tooltip opens on focus and hover.</li>
        </ul>
      </div>
    </PageShell>
  );
}
