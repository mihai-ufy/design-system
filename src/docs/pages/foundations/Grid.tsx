import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "../../../tokens/grid.css";
import "./Grid.css";

const tokens = [
  ["--ds-grid-columns", "12", "Number of columns in the layout grid"],
  ["--ds-grid-gutter", "var(--ds-space-4)", "Space between columns and rows"],
  ["--ds-grid-margin", "var(--ds-space-6)", "Outer page margin"],
  ["--ds-grid-max-width", "1200px", "Maximum content width"],
];
const breakpoints = [
  ["sm", "--ds-bp-sm", "640px", "Large phones"],
  ["md", "--ds-bp-md", "768px", "Tablets"],
  ["lg", "--ds-bp-lg", "1024px", "Small laptops"],
  ["xl", "--ds-bp-xl", "1280px", "Desktops"],
];
const spans = [12, 6, 4, 3];

export default function GridPage() {
  return (
    <PageShell title="Grid" section="Foundations">
      <div class="grid-section">
        <p>A 12-column grid keeps layouts aligned and predictable. Columns are flexible, gutters are fixed, and content is centered within a maximum width.</p>
      </div>

      <section class="grid-section">
        <h2>Columns</h2>
        <div class="grid-demo grid-demo--cols">
          <For each={Array.from({ length: 12 }, (_, i) => i + 1)}>{(n) => <div class="grid-demo__col" />}</For>
        </div>
      </section>

      <section class="grid-section">
        <h2>Spans</h2>
        <p>Items span any number of columns. Common splits are full, halves, thirds, and quarters.</p>
        <For each={spans}>
          {(s) => (
            <div class="grid-demo">
              <For each={Array.from({ length: 12 / s })}>
                {() => <div class="grid-demo__cell" style={{ "grid-column": `span ${s}` }}>span {s}</div>}
              </For>
            </div>
          )}
        </For>
      </section>

      <section class="grid-section">
        <h2>Auto-fill</h2>
        <p>For card collections, let the browser decide the column count with a minimum item width.</p>
        <div class="grid-demo__auto">
          <For each={[1, 2, 3, 4, 5, 6, 7]}>{(n) => <div class="grid-demo__cell">Item {n}</div>}</For>
        </div>
      </section>

      <section class="grid-section">
        <h2>Grid tokens</h2>
        <table class="grid-table">
          <thead><tr><th>Token</th><th>Value</th><th>Purpose</th></tr></thead>
          <tbody>
            <For each={tokens}>{(r) => <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td></tr>}</For>
          </tbody>
        </table>
      </section>

      <section class="grid-section">
        <h2>Breakpoints</h2>
        <table class="grid-table">
          <thead><tr><th>Name</th><th>Token</th><th>Min width</th><th>Typical device</th></tr></thead>
          <tbody>
            <For each={breakpoints}>{(r) => <tr><td>{r[0]}</td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>}</For>
          </tbody>
        </table>
        <p>CSS custom properties cannot be used inside media queries, so mirror these values literally in <code>@media (min-width: 768px)</code>.</p>
      </section>

      <section class="grid-section">
        <h2>Usage guidance</h2>
        <ul>
          <li>Design mobile first and add columns as the viewport grows.</li>
          <li>Keep gutters consistent; adjust spans instead of custom spacing.</li>
          <li>Use CSS grid for two-dimensional layout and flexbox for single-axis alignment.</li>
          <li>Cap line length by limiting content to the maximum width.</li>
        </ul>
      </section>
    </PageShell>
  );
}
