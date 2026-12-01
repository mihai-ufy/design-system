import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ShowMore } from "../../../components/ShowMore";
import "./ShowMore.css";

const props = [
  ["collapsedHeight", "number", "80", "Collapsed height in px."],
  ["expanded", "boolean", "-", "Controlled state."],
  ["defaultExpanded", "boolean", "false", "Initial state when uncontrolled."],
  ["onChange", "(expanded: boolean) => void", "-", "Called when toggled."],
  ["moreLabel", "string", "\"Show more\"", "Label when collapsed."],
  ["lessLabel", "string", "\"Show less\"", "Label when expanded."],
  ["class", "string", "-", "Extra class names."],
];

export default function ShowMorePage() {
  return (
    <PageShell title="ShowMore" section="Components">
      <div class="smr">
        <p>ShowMore clamps long content and lets users expand it.</p>
        <h2>Examples</h2>
        <ShowMore>
          <p>Design systems keep interfaces consistent. They bundle tokens, components and guidance so teams ship faster.</p>
          <p>Each component documents props, usage and accessibility so it can be adopted with confidence.</p>
          <p>Extra paragraph that is hidden until the content is expanded.</p>
        </ShowMore>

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
          <li>Do use it for optional detail such as long descriptions.</li>
          <li>Don't hide essential information behind it.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The toggle is a native button with <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Collapsed content stays in the DOM; clipped text is still readable by screen readers.</li>
          <li>The height transition is disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
