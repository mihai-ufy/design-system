import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Feedback } from "../../../components/Feedback";
import "./Feedback.css";

const props = [["onSubmit","(rating: number, comment: string) => void","-","Called with a 1-5 rating."],["label","string","\"How was your experience?\"","Heading."],["placeholder","string","\"Tell us more (optional)\"","Comment placeholder."]];

export default function FeedbackPage() {
  return (
    <PageShell title="Feedback" section="Components">
      <div class="fdb">
        <p>Feedback collects a quick emoji rating and an optional comment.</p>

        <h2>Default</h2>
        <div class="fdb__row">
          <Feedback onSubmit={(r, c) => console.log(r, c)} />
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
          <li>Do place it at the end of a flow or page.</li>
          <li>Don&apos;t ask more than one question.</li>
          <li>Don&apos;t show it repeatedly after dismissal.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Ratings form a radiogroup of buttons with text labels.</li>
          <li>Submit is disabled until a rating is chosen.</li>
          <li>Confirmation is announced via <code>role="status"</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
