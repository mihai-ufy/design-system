import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Radius.css";

const tokens = [
  ["--ds-radius-xs", "2px", "Hairline details, focus rings, tags"],
  ["--ds-radius-sm", "4px", "Tags, badges, inline code, menu items"],
  ["--ds-radius-md", "6px", "Buttons, inputs, selects"],
  ["--ds-radius-panel", "8px", "Metadata cards, dropdowns, panels"],
  ["--ds-radius-lg", "12px", "Kit preview cards, search bar, featured sections"],
  ["--ds-radius-xl", "16px", "Large panels and hero surfaces"],
  ["--ds-radius-full", "999px", "Chips, avatars, status dots, switches"],
];

export default function RadiusPage() {
  return (
    <PageShell title="Radius" section="Foundations">
      <div class="rad">
        <p>Corner radius sets how soft the interface feels. A small, fixed scale keeps shapes consistent across components.</p>

        <h2>Scale</h2>
        <div class="rad__grid">
          <For each={tokens}>{(t) => (
            <div class="rad__cell">
              <div class="rad__swatch" style={{ "border-radius": `var(${t[0]})` }} />
              <strong>{t[0].replace("--ds-radius-", "")}</strong>
              <code>{t[1]}</code>
            </div>
          )}</For>
        </div>

        <h2>Tokens</h2>
        <table>
          <thead><tr><th>Token</th><th>Value</th><th>Use for</th></tr></thead>
          <tbody>
            <For each={tokens}>{(t) => (
              <tr><td><code>{t[0]}</code></td><td>{t[1]}</td><td>{t[2]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>In context</h2>
        <div class="rad__demo">
          <button class="rad__btn">Button</button>
          <span class="rad__pill">Pill</span>
          <div class="rad__card">Card</div>
        </div>

        <h2>Nesting</h2>
        <p>An inner element should use a smaller radius than its container so corners look concentric. Roughly: inner radius = outer radius minus the padding between them.</p>
        <div class="rad__outer"><div class="rad__inner">Inner (sm) inside outer (lg)</div></div>

        <h2>Guidance</h2>
        <p>Use one radius per component family. Reserve full for elements whose height is their diameter. Avoid mixing sharp and rounded corners in the same group.</p>
      </div>
    </PageShell>
  );
}
