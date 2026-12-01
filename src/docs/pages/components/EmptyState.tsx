import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { EmptyState } from "../../../components/EmptyState";
import { Button } from "../../../components/Button";
import "./EmptyState.css";

const props = [["title","JSX.Element","required","Heading."],["description","JSX.Element","-","Supporting text."],["icon","JSX.Element","-","Decorative icon."],["action","JSX.Element","-","Call to action."]];

export default function EmptyStatePage() {
  return (
    <PageShell title="EmptyState" section="Components">
      <div class="emp">
        <p>EmptyState explains why a region has no content and offers a next step.</p>

        <h2>Default</h2>
        <div class="emp__row">
          <EmptyState icon="📭" title="No messages" description="When you receive messages they will show up here." action={<Button>Compose</Button>} />
        </div>

        <h2>Minimal</h2>
        <div class="emp__row">
          <EmptyState title="No results" />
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
          <li>Do explain what the area is for.</li>
          <li>Do offer a clear next action.</li>
          <li>Don&apos;t use it for errors; use ErrorMessage or Note.</li>
          <li>Don&apos;t show it while loading.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Title is an h3; adjust surrounding heading levels as needed.</li>
          <li>The icon is hidden from assistive tech.</li>
        </ul>
      </div>
    </PageShell>
  );
}
