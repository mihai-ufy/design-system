import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "../../../theme/shimmer.css";
import "./Shimmer.css";

const rows = [
  [".ds-shimmer", "class", "-", "Applies the moving highlight sweep to text."],
  ["--ds-shimmer-duration", "variable", "1.8s", "Time for one sweep."],
  ["--ds-shimmer-base", "variable", "var(--ds-text-secondary)", "Resting text colour."],
  ["--ds-shimmer-highlight", "variable", "var(--ds-text)", "Colour of the moving highlight."],
];

export default function ShimmerPage() {
  return (
    <PageShell title="Shimmer" section="Utilities">
      <div class="shm">
        <p>Shimmer is a CSS utility that sweeps a highlight across text to signal that something is loading or in progress.</p>

        <h2>Default</h2>
        <div class="shm__row"><span class="ds-shimmer shm__demo">Thinking...</span></div>

        <h2>Custom duration</h2>
        <div class="shm__row"><span class="ds-shimmer shm__demo shm__demo--fast">Generating response...</span></div>

        <h2>Custom colours</h2>
        <div class="shm__row"><span class="ds-shimmer shm__demo shm__demo--accent">Searching the web...</span></div>

        <h2>Classes and variables</h2>
        <table>
          <thead><tr><th>Name</th><th>Kind</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={rows}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td>{r[1]}</td><td><code>{r[2]}</code></td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Import <code>src/theme/shimmer.css</code>, then add <code>ds-shimmer</code> to an inline text element.</li>
          <li>Override the variables on the element or any ancestor to tune speed and colour.</li>
          <li>Do remove the class once loading finishes; don't leave it on static text.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Under <code>prefers-reduced-motion: reduce</code> the animation stops and the text uses the base colour.</li>
          <li>Text is made transparent to show the gradient, so keep base and highlight colours at sufficient contrast.</li>
          <li>The effect is visual only; announce status changes with <code>aria-busy</code> or a live region.</li>
        </ul>
      </div>
    </PageShell>
  );
}
