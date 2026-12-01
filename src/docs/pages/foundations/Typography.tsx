import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Typography.css";

const sizes = [
  ["--ds-text-overline", "0.6875rem", "Overline, uppercase section labels (11px)"],
  ["--ds-text-xs", "0.75rem", "Caption (12px)"],
  ["--ds-text-sm", "0.8125rem", "Small: secondary text, metadata (13px)"],
  ["--ds-text-input", "0.875rem", "Inputs, nav links, buttons (14px)"],
  ["--ds-text-md", "0.9375rem", "Body (15px)"],
  ["--ds-text-lg", "1.25rem", "Lead text (20px)"],
  ["--ds-text-xl", "1.5rem", "Subhead (24px)"],
  ["--ds-text-2xl", "2rem", "Section heading (32px)"],
  ["--ds-text-3xl", "3.75rem", "Headline (60px)"],
  ["--ds-text-4xl", "4.5rem", "Display (72px)"],
];
const weights = [
  ["--ds-weight-regular", "400", "Body text"],
  ["--ds-weight-medium", "500", "Labels, buttons"],
  ["--ds-weight-bold", "700", "General Sans display and headings only"],
];
const leadings = [
  ["--ds-leading-tight", "1.2", "Large headings"],
  ["--ds-leading-normal", "1.5", "UI text and short copy"],
  ["--ds-leading-relaxed", "1.7", "Long-form reading"],
];

export default function TypographyPage() {
  return (
    <PageShell title="Typography" section="Foundations">
      <div class="ty">
        <p class="ty__lead">
          Type is set with a small scale of sizes, weights and three line heights, all exposed as tokens so
          text stays consistent across components.
        </p>

        <h2>Font families</h2>
        <div class="ty__panel">
          <p style={{ "font-family": "var(--ds-font-display)", "font-weight": 700, "letter-spacing": "-0.03em", "font-size": "var(--ds-text-xl)", margin: 0 }}>
            Display (General Sans): Design systems, shared
          </p>
          <p style={{ "font-family": "var(--ds-font)", "font-size": "var(--ds-text-md)", margin: "var(--ds-space-2) 0 0" }}>
            Body (DM Sans): The quick brown fox jumps over the lazy dog
          </p>
          <p style={{ "font-family": "var(--ds-font-mono)", margin: "var(--ds-space-2) 0 0" }}>
            Code (JetBrains Mono): const answer = 42;
          </p>
        </div>

        <h2>Type scale</h2>
        <table class="ty__table">
          <thead><tr><th>Token</th><th>Value</th><th>Preview</th><th>Use</th></tr></thead>
          <tbody>
            <For each={sizes}>{(s) => (
              <tr>
                <td><code>{s[0]}</code></td>
                <td>{s[1]}</td>
                <td><div class="ty__sample" style={{ "font-size": `var(${s[0]})` }}>Design systems</div></td>
                <td>{s[2]}</td>
              </tr>
            )}</For>
          </tbody>
        </table>

        <h2>Weights</h2>
        <div class="ty__panel ty__weights">
          <For each={weights}>{(w) => <span style={{ "font-weight": `var(${w[0]})` }}>{w[1]} Aa</span>}</For>
        </div>
        <table class="ty__table">
          <tbody>
            <For each={weights}>{(w) => <tr><td><code>{w[0]}</code></td><td>{w[1]}</td><td>{w[2]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Line height</h2>
        <table class="ty__table">
          <tbody>
            <For each={leadings}>{(l) => (
              <tr><td><code>{l[0]}</code></td><td>{l[1]}</td><td>{l[2]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <div class="ty__panel" style={{ "margin-top": "var(--ds-space-3)" }}>
          <p style={{ "line-height": "var(--ds-leading-relaxed)", margin: 0, "max-width": "60ch" }}>
            Relaxed leading gives long paragraphs room to breathe, which helps readers keep their place across
            several lines of text.
          </p>
        </div>

        <h2>Usage</h2>
        <ul class="ty__ul">
          <li>Use at most three sizes on a single screen to keep hierarchy clear.</li>
          <li>Pair larger sizes with tight leading and tracking; keep body text at normal or relaxed.</li>
          <li>Limit line length to roughly 45 to 75 characters.</li>
          <li>Use the mono family for code, identifiers and tabular values only.</li>
          <li>Prefer weight over size to emphasize inline text.</li>
        </ul>
      </div>
    </PageShell>
  );
}
