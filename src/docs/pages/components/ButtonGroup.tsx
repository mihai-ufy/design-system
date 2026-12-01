import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ButtonGroup, ButtonGroupSeparator } from "../../../components/ButtonGroup";
import { Button } from "../../../components/Button";
import "./ButtonGroup.css";

const props = [
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout direction; merges borders and radii along that axis."],
  ["label", "string", "-", "Accessible name, rendered as aria-label."],
  ["class", "string", "-", "Extra class names."],
  ["ButtonGroupSeparator orientation", '"horizontal" | "vertical"', '"vertical"', "Direction of the divider line."],
];

export default function ButtonGroupPage() {
  return (
    <PageShell title="Button group" section="Components">
      <div class="bgp">
        <p>Button group joins related buttons into one control, merging borders and corner radii. Use it for closely related actions.</p>

        <h2>Horizontal</h2>
        <div class="bgp__row">
          <ButtonGroup label="Text alignment">
            <Button variant="secondary">Left</Button>
            <Button variant="secondary">Center</Button>
            <Button variant="secondary">Right</Button>
          </ButtonGroup>
        </div>

        <h2>Vertical</h2>
        <div class="bgp__row">
          <ButtonGroup orientation="vertical" label="Zoom">
            <Button variant="secondary">Zoom in</Button>
            <Button variant="secondary">Zoom out</Button>
          </ButtonGroup>
        </div>

        <h2>With separator</h2>
        <div class="bgp__row">
          <ButtonGroup label="Actions">
            <Button variant="secondary">Save</Button>
            <ButtonGroupSeparator />
            <Button variant="secondary">Save as</Button>
          </ButtonGroup>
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
          <li>Do group actions that belong together, such as alignment or view options.</li>
          <li>Do give the group a <code>label</code> when its purpose is not obvious.</li>
          <li>Don't group unrelated actions; use spacing instead.</li>
          <li>Use a separator between adjacent buttons with the same variant if borders would blur.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders <code>role="group"</code>; <code>label</code> sets its accessible name.</li>
          <li>Each button stays an individually focusable control in DOM order.</li>
          <li>The focused or hovered button is raised so its outline is not clipped by neighbours.</li>
          <li>The separator uses <code>role="separator"</code> with <code>aria-orientation</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
