import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./ScrollFade.css";

const classes = [
  [".ds-scroll-fade", "Vertical fade (alias of .ds-scroll-fade-y). Sets overflow-y: auto."],
  [".ds-scroll-fade-y", "Fades the top and bottom edges of a vertical scroll container."],
  [".ds-scroll-fade-x", "Fades the left and right edges of a horizontal scroll container."],
  ["--ds-scroll-fade-size", "CSS variable for the fade length. Default 2rem."],
];
const items = Array.from({ length: 20 }, (_, i) => i + 1);

export default function ScrollFadePage() {
  return (
    <PageShell title="Scroll fade" section="Utilities">
      <div class="sfd">
        <p>Scroll fade is a CSS utility that masks the edges of a scroll container so content fades out where more is available. Edges fade in and out as you scroll using <code>animation-timeline: scroll()</code>, with a static fade as the fallback.</p>

        <h2>Vertical</h2>
        <div class="sfd__box ds-scroll-fade" tabindex="0" role="region" aria-label="Vertical list">
          <For each={items}>{(n) => <p class="sfd__item">Item {n}</p>}</For>
        </div>
        <pre><code>{`<div class="ds-scroll-fade" style="height: 160px">...</div>`}</code></pre>

        <h2>Horizontal</h2>
        <div class="ds-scroll-fade-x" tabindex="0" role="region" aria-label="Horizontal chips">
          <div class="sfd__chips"><For each={items}>{(n) => <span class="sfd__chip">Chip {n}</span>}</For></div>
        </div>
        <pre><code>{`<div class="ds-scroll-fade-x">...</div>`}</code></pre>

        <h2>Fade size</h2>
        <div class="sfd__box ds-scroll-fade" style={{ "--ds-scroll-fade-size": "4rem" }} tabindex="0" role="region" aria-label="Large fade">
          <For each={items}>{(n) => <p class="sfd__item">Item {n}</p>}</For>
        </div>
        <pre><code>{`<div class="ds-scroll-fade" style="--ds-scroll-fade-size: 4rem">...</div>`}</code></pre>

        <h2>Classes and variables</h2>
        <table>
          <thead><tr><th>Name</th><th>Description</th></tr></thead>
          <tbody>
            <For each={classes}>{(c) => <tr><td><code>{c[0]}</code></td><td>{c[1]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do give the container a bounded height or width so it can scroll.</li>
          <li>Do pick the class matching the scroll axis.</li>
          <li>Don't use it on content where the edges must stay fully legible, such as sticky headers.</li>
          <li>Browsers without scroll-driven animations show both edges faded at all times.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The mask is purely visual; content stays in the DOM and accessible.</li>
          <li>Make scrollable regions keyboard reachable with <code>tabindex="0"</code> and give them a role and label.</li>
          <li>Animation is disabled under <code>prefers-reduced-motion</code>, leaving a static fade.</li>
        </ul>
      </div>
    </PageShell>
  );
}
