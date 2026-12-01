import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "../../../tokens/spacing.css";
import "./Spacing.css";

const scale = [
  ["--ds-space-1", "4px", "Icon-to-label gaps, tight inline groups"],
  ["--ds-space-2", "8px", "Compact padding, gaps between related controls"],
  ["--ds-space-3", "12px", "Input padding, list item gaps"],
  ["--ds-space-4", "16px", "Default padding for cards and panels"],
  ["--ds-space-5", "20px", "Roomy control groups"],
  ["--ds-space-6", "24px", "Section padding, page gutters"],
  ["--ds-space-8", "32px", "Separation between sections"],
  ["--ds-space-12", "48px", "Page-level breathing room"],
];

export default function SpacingPage() {
  return (
    <PageShell title="Spacing" section="Foundations">
      <p class="sp-lead">
        Spacing follows a 4px base unit. Using a small set of steps keeps layouts rhythmic and makes
        components feel related.
      </p>

      <h2 class="sp-h">Scale</h2>
      <table class="sp-table">
        <thead><tr><th>Token</th><th>Value</th><th>Preview</th><th>Typical use</th></tr></thead>
        <tbody>
          <For each={scale}>
            {(row) => (
              <tr>
                <td><code>{row[0]}</code></td>
                <td>{row[1]}</td>
                <td><span class="sp-bar" style={{ width: `var(${row[0]})` }} /></td>
                <td>{row[2]}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>

      <h2 class="sp-h">Gap</h2>
      <p class="sp-lead">Use gap on flex and grid containers rather than margins on children.</p>
      <div class="sp-demo sp-demo--gap">
        <span class="sp-box">One</span><span class="sp-box">Two</span><span class="sp-box">Three</span>
      </div>

      <h2 class="sp-h">Padding</h2>
      <p class="sp-lead">Outer padding (<code>--ds-space-6</code>) is larger than inner padding (<code>--ds-space-3</code>).</p>
      <div class="sp-pad"><span>Nested content</span></div>

      <h2 class="sp-h">Guidelines</h2>
      <ul class="sp-list">
        <li>Pick the nearest scale step; avoid one-off pixel values.</li>
        <li>Related items sit closer together than unrelated ones.</li>
        <li>Keep padding consistent across sibling components.</li>
        <li>Reference tokens, never hard-coded numbers, so spacing can be tuned centrally.</li>
      </ul>
    </PageShell>
  );
}
