import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ErrorMessage } from "../../../components/ErrorMessage";
import "./ErrorMessage.css";

const props = [["size","\"sm\" | \"md\"","\"sm\"","Text size."]];

export default function ErrorMessagePage() {
  return (
    <PageShell title="ErrorMessage" section="Components">
      <div class="err">
        <p>ErrorMessage is inline error text, typically shown below a form field.</p>

        <h2>Default</h2>
        <div class="err__row">
          <ErrorMessage>Email is required.</ErrorMessage>
        </div>

        <h2>Medium</h2>
        <div class="err__row">
          <ErrorMessage size="md">Could not save changes.</ErrorMessage>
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
          <li>Do say what went wrong and how to fix it.</li>
          <li>Do link it to its field with aria-describedby.</li>
          <li>Don&apos;t show it before the user has interacted.</li>
          <li>Don&apos;t use it for non-error info; use Note.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders <code>role="alert"</code> so it is announced when inserted.</li>
          <li>The icon is hidden from assistive tech.</li>
        </ul>
      </div>
    </PageShell>
  );
}
