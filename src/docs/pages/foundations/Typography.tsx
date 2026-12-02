import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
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
  ["--ds-weight-medium", "500", "Labels, buttons (--ds-weight-semibold is an alias)"],
  ["--ds-weight-bold", "700", "General Sans display and headings only"],
];
const leadings = [
  ["--ds-leading-tight", "1.15", "Large headings"],
  ["--ds-leading-normal", "1.5", "UI text and short copy"],
  ["--ds-leading-relaxed", "1.7", "Long-form reading"],
];

export default function TypographyPage() {
  return (
    <PageShell
      title="Typography"
      section="Foundations"
      description="A small scale of sizes, weights and three line heights, all exposed as tokens so text stays consistent across components."
    >
      <Section title="Font families" description="Display for headings, body for UI copy, mono for code.">
        <Example
          layout="column"
          align="stretch"
          code={`font-family: var(--ds-font-display);
font-family: var(--ds-font);
font-family: var(--ds-font-mono);`}
          lang="css"
        >
          <p style={{ "font-family": "var(--ds-font-display)", "font-weight": 700, "letter-spacing": "-0.03em", "font-size": "var(--ds-text-xl)" }}>
            Display (General Sans): Design systems, shared
          </p>
          <p style={{ "font-family": "var(--ds-font)", "font-size": "var(--ds-text-md)" }}>
            Body (DM Sans): The quick brown fox jumps over the lazy dog
          </p>
          <p style={{ "font-family": "var(--ds-font-mono)" }}>
            Code (JetBrains Mono): const answer = 42;
          </p>
        </Example>
      </Section>

      <Section title="Type scale" description="Ten sizes from an 11px overline to a 72px display headline.">
        <Example layout="column" align="stretch" label="Type scale" code={`font-size: var(--ds-text-md);`} lang="css">
          <For each={sizes}>{(s, i) => (
            <div class="ty__row">
              <code>{s[0].replace("--ds-text-", "")}</code>
              <span class={["ty__sample", i() >= 7 && "ty__sample--display"]} style={{ "font-size": `var(${s[0]})` }}>Design systems</span>
            </div>
          )}</For>
        </Example>
        <DocTable columns={["Token", "Value", "Use"]}>
          <For each={sizes}>{(s) => <tr><td><code>{s[0]}</code></td><td>{s[1]}</td><td>{s[2]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section
        title="Form controls on touch screens"
        description="iOS Safari zooms into a focused field whose text is under 16px. Form controls floor their font size with this token, which is 16px under (pointer: coarse)."
      >
        <DocTable columns={["Token", "Value", "Use"]}>
          <tr><td><code>--ds-text-control-min</code></td><td>0px; 16px on touch screens</td><td><code>font-size: max(var(--ds-text-input), var(--ds-text-control-min))</code> on custom text inputs, textareas and selects</td></tr>
        </DocTable>
      </Section>

      <Section title="Weights">
        <Example class="ty__weights" minHeight={140} code={`font-weight: var(--ds-weight-medium);`} lang="css">
          <For each={weights}>{(w) => <span style={{ "font-weight": `var(${w[0]})` }}>{w[1]} Aa</span>}</For>
        </Example>
        <DocTable columns={["Token", "Value", "Use for"]}>
          <For each={weights}>{(w) => <tr><td><code>{w[0]}</code></td><td>{w[1]}</td><td>{w[2]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section title="Line height" description="Relaxed leading gives long paragraphs room to breathe.">
        <Example minHeight={140} code={`line-height: var(--ds-leading-relaxed);`} lang="css">
          <p class="ty__relaxed">
            Relaxed leading gives long paragraphs room to breathe, which helps readers keep their place across
            several lines of text.
          </p>
        </Example>
        <DocTable columns={["Token", "Value", "Use for"]}>
          <For each={leadings}>{(l) => <tr><td><code>{l[0]}</code></td><td>{l[1]}</td><td>{l[2]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Use at most three sizes on a single screen to keep hierarchy clear.</li>
          <li>Pair larger sizes with tight leading and tracking; keep body text at normal or relaxed.</li>
          <li>Limit line length to roughly 45 to 75 characters.</li>
          <li>Use the mono family for code, identifiers and tabular values only.</li>
          <li>Prefer weight over size to emphasize inline text.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
