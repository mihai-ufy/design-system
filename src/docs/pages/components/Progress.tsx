import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Progress } from "../../../components/Progress";
import "./Progress.css";

const props = [["value","number","-","Current value; omit for indeterminate."],["max","number","100","Upper bound."],["tone","\"primary\" | \"success\" | \"danger\"","\"primary\"","Bar color."],["size","\"sm\" | \"md\" | \"lg\"","\"md\"","4px, 8px or 12px."],["label","string","\"Progress\"","Accessible name."],["showValue","boolean","false","Show the percentage."]];

export default function ProgressPage() {
  return (
    <PageShell title="Progress" section="Components">
      <div class="prg">
        <p>Progress shows how far a task with a known length has advanced. Omit value for an indeterminate bar.</p>

        <h2>Determinate</h2>
        <div class="prg__row">
          <Progress value={60} label="Upload" />
        </div>

        <h2>Sizes and tones</h2>
        <div class="prg__row">
          <Progress size="sm" value={30} /><Progress value={70} tone="success" showValue /><Progress size="lg" value={90} tone="danger" showValue />
        </div>

        <h2>Indeterminate</h2>
        <div class="prg__row">
          <Progress />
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
          <li>Do use it when progress can be measured.</li>
          <li>Do give it an accessible label.</li>
          <li>Don&apos;t use it for unknown durations when a Spinner suffices.</li>
          <li>Don&apos;t use it to show a static quantity; use Gauge or Capacity.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders <code>role="progressbar"</code> with aria-valuemin, aria-valuemax and aria-valuenow.</li>
          <li>aria-valuenow is omitted when indeterminate.</li>
          <li>Reduced motion slows the indeterminate animation.</li>
        </ul>
      </div>
    </PageShell>
  );
}
