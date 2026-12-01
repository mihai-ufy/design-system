import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, Section } from "../../kit";
import "./ScrollFade.css";

const classes = [
  [".ds-scroll-fade", "Vertical fade (alias of .ds-scroll-fade-y). Sets overflow-y: auto."],
  [".ds-scroll-fade-y", "Fades the top and bottom edges of a vertical scroll container."],
  [".ds-scroll-fade-x", "Fades the left and right edges of a horizontal scroll container."],
  ["--ds-scroll-fade-size", "Fade length, set on the container or any ancestor. Default 2rem."],
];
const items = Array.from({ length: 20 }, (_, i) => i + 1);

export default function ScrollFadePage() {
  return (
    <PageShell
      title="Scroll fade"
      section="Utilities"
      description="A CSS utility that masks the edges of a scroll container so content fades out where more is available."
    >
      <Example
        align="stretch"
        code={`<div
  class="ds-scroll-fade"
  style="height: 160px"
  tabindex="0"
  role="region"
  aria-label="List"
>
  …
</div>`}
      >
        <div class="sfd__box ds-scroll-fade" tabindex="0" role="region" aria-label="Vertical list">
          <For each={items}>{(n) => <p class="sfd__item">Item {n}</p>}</For>
        </div>
      </Example>

      <Section title="Usage" description={<>Edges fade in and out as you scroll using <code>animation-timeline: scroll()</code>, with a static fade as the fallback.</>}>
        <Code lang="tsx" code={`<div class="ds-scroll-fade" style="height: 160px">…</div>`} />
      </Section>

      <Section title="Horizontal" description={<>Use <code>ds-scroll-fade-x</code> for horizontal scrollers.</>}>
        <Example
          align="stretch"
          code={`<div class="ds-scroll-fade-x" tabindex="0" role="region" aria-label="Chips">
  …
</div>`}
        >
          <div class="ds-scroll-fade-x sfd__x" tabindex="0" role="region" aria-label="Horizontal chips">
            <div class="sfd__chips"><For each={items}>{(n) => <span class="sfd__chip">Chip {n}</span>}</For></div>
          </div>
        </Example>
      </Section>

      <Section title="Fade size" description={<>Set <code>--ds-scroll-fade-size</code> to change the fade length.</>}>
        <Example
          align="stretch"
          code={`<div class="ds-scroll-fade" style="--ds-scroll-fade-size: 4rem">…</div>`}
        >
          <div class="sfd__box ds-scroll-fade" style={{ "--ds-scroll-fade-size": "4rem" }} tabindex="0" role="region" aria-label="Large fade">
            <For each={items}>{(n) => <p class="sfd__item">Item {n}</p>}</For>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines" description="Browsers without scroll-driven animations show both edges faded at all times.">
        <DoDont
          do={["Give the container a bounded height or width so it can scroll.", "Pick the class that matches the scroll axis."]}
          dont={["Use it where the edges must stay fully legible, such as sticky headers.", "Nest two fades on the same axis."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The mask is purely visual; content stays in the DOM and accessible.</li>
          <li>Make scrollable regions keyboard reachable with <code>tabindex="0"</code> and give them a role and label.</li>
          <li>Animation is disabled under <code>prefers-reduced-motion</code>, leaving a static fade.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Classes and variables.">
        <DocTable columns={["Name", "Description"]} wrap>
          <For each={classes}>{(c) => <tr><td><code>{c[0]}</code></td><td>{c[1]}</td></tr>}</For>
        </DocTable>
      </Section>
    </PageShell>
  );
}
