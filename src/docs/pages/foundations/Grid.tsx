import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
import "../../../../packages/core/src/tokens/grid.css";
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
    <PageShell
      title="Grid"
      section="Foundations"
      description="A 12-column grid keeps layouts aligned: columns are flexible, gutters are fixed, and content is centered within a maximum width."
    >
      <Section title="Columns" description="Twelve equal columns separated by the grid gutter.">
        <Example
          align="stretch"
          code={`.grid {
  display: grid;
  grid-template-columns: repeat(var(--ds-grid-columns), 1fr);
  gap: var(--ds-grid-gutter);
}`}
          lang="css"
        >
          <div class="grid-demo">
            <For each={Array.from({ length: 12 }, (_, i) => i + 1)}>{(n) => <div class="grid-demo__col">{n}</div>}</For>
          </div>
        </Example>
      </Section>

      <Section title="Spans" description="Items span any number of columns. Common splits are full, halves, thirds and quarters.">
        <Example
          layout="column"
          align="stretch"
          code={`<div class="grid">
  <div style="grid-column: span 6">span 6</div>
  <div style="grid-column: span 6">span 6</div>
</div>`}
        >
          <For each={spans}>
            {(s) => (
              <div class="grid-demo">
                <For each={Array.from({ length: 12 / s })}>
                  {() => <div class="grid-demo__cell" style={{ "grid-column": `span ${s}` }}>span {s}</div>}
                </For>
              </div>
            )}
          </For>
        </Example>
      </Section>

      <Section title="Auto-fill" description="For card collections, let the browser decide the column count with a minimum item width.">
        <Example
          align="stretch"
          lang="css"
          code={`.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--ds-grid-gutter);
}`}
        >
          <div class="grid-demo__auto">
            <For each={[1, 2, 3, 4, 5, 6, 7]}>{(n) => <div class="grid-demo__cell">Item {n}</div>}</For>
          </div>
        </Example>
      </Section>

      <Section title="Grid tokens">
        <DocTable columns={["Token", "Value", "Purpose"]}>
          <For each={tokens}>{(r) => <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section
        title="Breakpoints"
        description={<>CSS custom properties cannot be used inside media queries, so mirror these values literally in <code>@media (min-width: 768px)</code>.</>}
      >
        <DocTable columns={["Name", "Token", "Min width", "Typical device"]}>
          <For each={breakpoints}>{(r) => <tr><td>{r[0]}</td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Design mobile first and add columns as the viewport grows.</li>
          <li>Keep gutters consistent; adjust spans instead of custom spacing.</li>
          <li>Use CSS grid for two-dimensional layout and flexbox for single-axis alignment.</li>
          <li>Cap line length by limiting content to the maximum width.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
