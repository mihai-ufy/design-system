import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Note } from "../../../components/Note";
import { Button } from "../../../components/Button";
import "./Note.css";

const props = [["tone","\"neutral\" | \"info\" | \"success\" | \"warning\" | \"danger\"","\"neutral\"","Color treatment."],["title","JSX.Element","-","Bold heading."],["action","JSX.Element","-","Trailing content such as a button."],["role","string","\"note\"","\"alert\" for danger by default."]];

export default function NotePage() {
  return (
    <PageShell title="Note" section="Components">
      <div class="nte">
        <p>Note is a callout that draws attention to contextual information.</p>

        <h2>Tones</h2>
        <div class="nte__row">
          <Note>Neutral note.</Note><Note tone="info">Heads up.</Note><Note tone="success">Saved.</Note><Note tone="warning">Check your plan.</Note><Note tone="danger">Something failed.</Note>
        </div>

        <h2>Title and action</h2>
        <div class="nte__row">
          <Note tone="info" title="Update available" action={<Button size="sm">Update</Button>}>Version 2 is out.</Note>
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
          <li>Do keep notes short.</li>
          <li>Do use the tone that matches severity.</li>
          <li>Don&apos;t use notes for transient messages; use Toast.</li>
          <li>Don&apos;t stack many notes.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Uses <code>role="note"</code>; danger tone uses <code>role="alert"</code>.</li>
          <li>Color is supplemental to the text content.</li>
        </ul>
      </div>
    </PageShell>
  );
}
