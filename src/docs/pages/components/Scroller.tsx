import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Scroller } from "../../../components/Scroller";
import "./Scroller.css";

const props = [
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Scroll direction."],
  ["label", "string", "-", "Accessible name of the scroll region."],
  ["class", "string", "-", "Extra class names."],
];
const items = Array.from({ length: 20 }, (_, i) => i + 1);

export default function ScrollerPage() {
  return (
    <PageShell title="Scroller" section="Components">
      <div class="scr">
        <p>Scroller is a scroll container that fades its edges to hint that more content is available.</p>

        <h2>Vertical</h2>
        <Scroller label="Items" style={{ height: "160px" }}>
          <For each={items}>{(n) => <p class="scr__item">Item {n}</p>}</For>
        </Scroller>

        <h2>Horizontal</h2>
        <Scroller orientation="horizontal" label="Chips">
          <div class="scr__chips"><For each={items}>{(n) => <span class="scr__chip">Chip {n}</span>}</For></div>
        </Scroller>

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
          <li>Do give it a bounded height or width.</li>
          <li>Don't nest scrollers in the same direction.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a focusable <code>region</code> so keyboard users can scroll with arrow keys.</li>
          <li>Provide <code>label</code> so the region is named.</li>
        </ul>
      </div>
    </PageShell>
  );
}
