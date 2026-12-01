import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Spinner.css";

const props = [
  ["size", '"sm" | "md" | "lg"', '"md"', "Diameter of the ring: 16, 24 or 40px."],
  ["label", "string", '"Loading"', "Accessible name announced to screen readers."],
  ["class", "string", "-", "Extra class names on the root element."],
];

export default function SpinnerPage() {
  return (
    <PageShell title="Spinner" section="Components">
      <div class="spn">
        <p class="spn__notice"><strong>Planned, not yet implemented.</strong> Spinner is listed as planned in the registry and is not in <code>src/components</code>. The API below is a proposal and the examples are static mockups.</p>

        <p>A spinner is an indeterminate indicator that something is pending and its duration is unknown.</p>

        <h2>Anatomy</h2>
        <p>A single ring with a track in <code>--ds-border</code> and an arc in <code>--ds-primary</code>, rotating linearly. It inherits no text, so the accessible name comes from a label.</p>
        <div class="spn__row">
          <For each={[["sm", "Small"], ["md", "Medium"], ["lg", "Large"]]}>{(s) => (
            <div class="spn__cell"><span class={`spn__ring spn__ring--${s[0]}`} /><span>{s[1]}</span></div>
          )}</For>
        </div>

        <h2>In a button</h2>
        <p>When an action is pending, show a small spinner beside the label and keep the label so the width does not jump.</p>
        <div class="spn__row">
          <button class="spn__btn" aria-busy="true" disabled><span class="spn__ring spn__ring--sm" />Saving</button>
        </div>

        <h2>Proposed API</h2>
        <pre><code>{`<Spinner size="sm" label="Saving" />`}</code></pre>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="spn__cols">
          <div>
            <strong>Do</strong>
            <ul>
              <li>Use for short waits on a button or small area.</li>
              <li>Keep the triggering label visible next to it.</li>
              <li>Use Skeleton for initial page or card loads.</li>
            </ul>
          </div>
          <div>
            <strong>Don't</strong>
            <ul>
              <li>Show several spinners on one screen.</li>
              <li>Use it when progress is known; use a progress bar.</li>
              <li>Leave it spinning with no timeout or error state.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Root uses <code>role="status"</code> with an accessible name from <code>label</code>.</li>
          <li>Set <code>aria-busy="true"</code> on the region or button being updated.</li>
          <li>Under <code>prefers-reduced-motion</code>, slow the rotation rather than removing it, so the state stays visible.</li>
          <li>Never rely on color alone; the arc and track differ in contrast with the surface.</li>
        </ul>
      </div>
    </PageShell>
  );
}
