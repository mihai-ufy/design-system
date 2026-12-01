import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Materials.css";

const materials = [
  { name: "small", radius: "--ds-radius-sm", use: "Subtle separation: inputs, tags, inline surfaces that sit on the page." },
  { name: "medium", radius: "--ds-radius-md", use: "Cards and panels that group related content." },
  { name: "large", radius: "--ds-radius-lg", use: "Raised, prominent containers such as feature cards." },
  { name: "tooltip", radius: "--ds-radius-md", use: "Short-lived hints that float just above the trigger." },
  { name: "menu", radius: "--ds-radius-lg", use: "Dropdowns, popovers and command lists anchored to a control." },
  { name: "modal", radius: "--ds-radius-lg", use: "Dialogs that interrupt the flow and demand attention." },
  { name: "fullscreen", radius: "--ds-radius-lg", use: "Top-most overlays that cover most of the viewport." },
];

export default function MaterialsPage() {
  return (
    <PageShell title="Materials" section="Foundations">
      <section class="mat-section">
        <h2>Overview</h2>
        <p>
          Materials describe how a surface looks and how high it sits above the page. Each one pairs a border ring,
          a shadow and a corner radius, so elevation reads consistently in light and dark themes.
        </p>
      </section>

      <section class="mat-section">
        <h2>Surface levels</h2>
        <p>Ordered from flush with the page to floating furthest above it.</p>
        <div class="mat-grid">
          <For each={materials}>
            {(m) => (
              <div class={`mat-card mat-card--${m.name}`}>
                <strong>{m.name}</strong>
                <code>--ds-material-{m.name}</code>
              </div>
            )}
          </For>
        </div>
      </section>

      <section class="mat-section">
        <h2>Tokens</h2>
        <table class="mat-table">
          <thead><tr><th>Token</th><th>Radius</th><th>Use for</th></tr></thead>
          <tbody>
            <For each={materials}>
              {(m) => (
                <tr>
                  <td><code>--ds-material-{m.name}</code></td>
                  <td><code>var({m.radius})</code></td>
                  <td>{m.use}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </section>

      <section class="mat-section">
        <h2>Usage guidance</h2>
        <ul class="mat-list">
          <li>Pick the lowest level that still separates the surface from what is behind it.</li>
          <li>Apply the shadow token as <code>box-shadow</code> and pair it with the matching radius.</li>
          <li>Keep floating layers (tooltip, menu, modal) above in-page ones; never nest a higher level inside a lower one.</li>
          <li>Use <code>--ds-material-base</code> as the fill so surfaces follow the active theme.</li>
        </ul>
      </section>
    </PageShell>
  );
}
