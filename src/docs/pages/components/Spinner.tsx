import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Spinner } from "../../../components/Spinner";
import { Button } from "../../../components/Button";
import "./Spinner.css";

const props = [
  ["size", '"sm" | "md" | "lg"', '"md"', "14px, 20px or 32px."],
  ["color", '"muted" | "primary" | "current"', '"muted"', "current inherits the surrounding text color."],
  ["label", "string", '"Loading"', "Accessible name announced by screen readers."],
  ["class", "string", "-", "Extra class names."],
];

export default function SpinnerPage() {
  return (
    <PageShell title="Spinner" section="Components">
      <div class="spn">
        <p>Spinner indicates that something is loading and its duration is unknown. Use it for short waits; prefer a skeleton for content layout.</p>

        <h2>Sizes</h2>
        <div class="spn__row">
          <Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" />
        </div>

        <h2>Colors</h2>
        <div class="spn__row">
          <Spinner /><Spinner color="primary" /><span style={{ color: "var(--ds-danger, crimson)" }}><Spinner color="current" /></span>
        </div>

        <h2>In a button</h2>
        <div class="spn__row">
          <Button disabled><Spinner size="sm" color="current" label="Saving" /> Saving</Button>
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
          <li>Do show a spinner for waits of roughly one second or more.</li>
          <li>Do pair it with text when the action is not obvious.</li>
          <li>Don't use it for known progress; use a progress bar instead.</li>
          <li>Don't stack many spinners on one screen.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders with <code>role="status"</code> and an <code>aria-label</code>; customize it with <code>label</code>.</li>
          <li>The SVG is hidden from assistive tech.</li>
          <li>With <code>prefers-reduced-motion: reduce</code> the rotation slows to a gentle 3s turn rather than stopping, so loading remains visible.</li>
        </ul>
      </div>
    </PageShell>
  );
}
