import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Separator } from "../../../components/Separator";
import "./Separator.css";

const props = [
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Direction of the line. Vertical fills the height of a flex row."],
  ["decorative", "boolean", "true", "When true renders role=\"none\". Set false for role=\"separator\" (with aria-orientation when vertical)."],
  ["class", "string", "-", "Extra class names."],
];

export default function SeparatorPage() {
  return (
    <PageShell title="Separator" section="Components">
      <div class="sep">
        <p>Separator visually or semantically divides content, horizontally or vertically.</p>

        <h2>Horizontal</h2>
        <div class="sep__box">
          <strong>Design System</strong>
          <span>Accessible, themeable components.</span>
          <Separator />
          <span>Below the divider.</span>
        </div>

        <h2>Vertical</h2>
        <div class="sep__box">
          <div class="sep__inline">
            <span>Blog</span><Separator orientation="vertical" />
            <span>Docs</span><Separator orientation="vertical" />
            <span>Source</span>
          </div>
        </div>

        <h2>Semantic</h2>
        <div class="sep__box">
          <span>Section one</span>
          <Separator decorative={false} aria-label="End of section one" />
          <span>Section two</span>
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
          <li>Do use it to group related content or split inline items such as nav links.</li>
          <li>Do prefer spacing alone when grouping is already clear.</li>
          <li>Don't use it as a border for a container; style the container instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Decorative by default: <code>role="none"</code>, ignored by assistive tech.</li>
          <li>With <code>decorative={"{false}"}</code> it renders <code>role="separator"</code>; vertical adds <code>aria-orientation="vertical"</code> (horizontal is the implicit default).</li>
          <li>Use semantic separators only when the division is meaningful to non-visual users.</li>
        </ul>
      </div>
    </PageShell>
  );
}
