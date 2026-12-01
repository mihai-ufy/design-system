import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { LoadingDots } from "../../../components/LoadingDots";
import "./LoadingDots.css";

const props = [["size","\"sm\" | \"md\" | \"lg\"","\"md\"","3px, 4px or 6px dots."],["label","string","\"Loading\"","Accessible name."]];

export default function LoadingDotsPage() {
  return (
    <PageShell title="LoadingDots" section="Components">
      <div class="ldd">
        <p>LoadingDots is a compact three-dot loading indicator for inline text and buttons, such as when something is being generated.</p>

        <h2>Sizes</h2>
        <div class="ldd__row">
          <LoadingDots size="sm" /><LoadingDots /><LoadingDots size="lg" />
        </div>

        <h2>Inline</h2>
        <div class="ldd__row">
          <span>Thinking <LoadingDots /></span>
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
          <li>Do use it inline next to short text.</li>
          <li>Don&apos;t use it for long waits; use Spinner or Progress.</li>
          <li>Don&apos;t use it more than once per region.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders <code>role="status"</code> with an aria-label.</li>
          <li>Dots are hidden from assistive tech.</li>
          <li>Reduced motion slows the animation.</li>
        </ul>
      </div>
    </PageShell>
  );
}
