import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Card } from "../../../components/Card";
import { Button } from "../../../components/Button";
import "./Card.css";

const props = [
  ["title", "string", "-", "Optional heading rendered at the top."],
  ["variant", '"default" | "muted" | "flat"', '"default"', "Surface treatment. Muted uses the page background; flat removes the shadow."],
  ["padding", '"none" | "sm" | "md" | "lg"', '"md"', "Inner padding. Use none for edge-to-edge media."],
  ["interactive", "boolean", "false", "Adds hover elevation and focus ring."],
  ["footer", "JSX.Element", "-", "Footer area separated by a divider."],
  ["children", "JSX.Element", "-", "Card body."],
  ["class", "string", "-", "Extra class names. Other HTML attributes pass through."],
];

export default function CardPage() {
  return (
    <PageShell title="Card" section="Components">
      <div class="cardp">
        <p>Cards group related content and actions into a single contained surface.</p>

        <h2>Default</h2>
        <Card title="Project settings">Manage the name, domain and environment of this project.</Card>

        <h2>Variants</h2>
        <div class="cardp__row">
          <For each={["default", "muted", "flat"] as const}>{(v) => (
            <Card variant={v} title={v}><p>A {v} card.</p></Card>
          )}</For>
        </div>

        <h2>Padding</h2>
        <div class="cardp__row">
          <For each={["none", "sm", "md", "lg"] as const}>{(p) => (
            <Card padding={p}><p>{p === "none" ? "No padding" : `Padding ${p}`}</p></Card>
          )}</For>
        </div>

        <h2>With footer</h2>
        <Card title="Deployment" footer={<><span>Updated 2 minutes ago</span><Button size="sm">Redeploy</Button></>}>
          Production is live and healthy.
        </Card>

        <h2>Interactive</h2>
        <div class="cardp__row">
          <Card interactive tabindex={0} title="Open dashboard"><p>Hover or focus to see elevation.</p></Card>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td><code>{r[2]}</code></td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="cardp__dd">
          <div class="cardp__do"><strong>Do</strong><ul>
            <li>Keep one subject per card.</li>
            <li>Place actions in the footer.</li>
            <li>Make the entire card interactive only when it has a single destination.</li>
          </ul></div>
          <div class="cardp__dont"><strong>Don't</strong><ul>
            <li>Nest cards inside cards.</li>
            <li>Put several unrelated primary actions in one card.</li>
            <li>Use a card when plain layout spacing would do.</li>
          </ul></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The card renders a <code>section</code>; the title is an <code>h3</code>, so keep heading levels in order.</li>
          <li>An interactive card should contain a real link or button, or be given a role and <code>tabindex</code> with key handling.</li>
          <li>Focus is shown with a visible ring using the focus token in light and dark themes.</li>
        </ul>
      </div>
    </PageShell>
  );
}
