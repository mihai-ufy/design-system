import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
import "./Colors.css";

const ramps: Record<string, string[]> = {
  Gray: ["0", "50", "100", "200", "300", "500", "700", "900"],
  Indigo: ["100", "300", "500", "600", "700"],
  Amber: ["100", "500", "600"],
  Red: ["100", "500", "600"],
  Green: ["100", "500", "600"],
};

const semantic: [token: string, use: string][] = [
  ["--ds-bg", "App canvas behind surfaces"],
  ["--ds-bg-alt", "Code panels, wells, hovered rows"],
  ["--ds-surface", "Cards, menus, modals, inputs"],
  ["--ds-border", "Dividers and component outlines"],
  ["--ds-text", "Primary copy and headings"],
  ["--ds-text-secondary", "Descriptions and supporting copy"],
  ["--ds-text-muted", "Captions, hints, placeholders"],
  ["--ds-primary", "Main actions, links, selected state"],
  ["--ds-primary-hover", "Hover/pressed state of primary"],
  ["--ds-primary-strong", "Primary fills that carry white text (4.5:1 in both themes)"],
  ["--ds-primary-soft", "Tinted backgrounds for info"],
  ["--ds-on-primary", "Text and icons on primary fills"],
  ["--ds-danger", "Destructive actions and errors"],
  ["--ds-danger-soft", "Error backgrounds"],
  ["--ds-danger-text", "Text on danger soft"],
  ["--ds-success", "Confirmation and positive status"],
  ["--ds-success-soft", "Success backgrounds"],
  ["--ds-success-text", "Text on success soft"],
  ["--ds-warning", "Caution and pending states"],
  ["--ds-warning-soft", "Warning backgrounds"],
  ["--ds-warning-text", "Text on warning soft"],
  ["--ds-focus", "Keyboard focus ring"],
];

export default function ColorsPage() {
  return (
    <PageShell
      title="Colors"
      section="Foundations"
      description="Raw palette scales hold the values and semantic tokens give them a job, so components stay in sync across light and dark themes."
    >
      <Section title="Palette" description={<>Raw scales, named <code>--ds-&lt;scale&gt;-&lt;step&gt;</code>. Higher steps are darker.</>}>
        <Example layout="column" align="stretch" label="Color palette">
          <For each={Object.entries(ramps)}>
            {([name, steps]) => (
              <div class="colors__ramp">
                <strong class="colors__name">{name}</strong>
                <div class="colors__steps">
                  <For each={steps}>
                    {(s) => (
                      <div class="colors__chip" title={`--ds-${name.toLowerCase()}-${s}`}>
                        <div class="colors__swatch" style={{ background: `var(--ds-${name.toLowerCase()}-${s})` }} />
                        <code>{s}</code>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            )}
          </For>
        </Example>
      </Section>

      <Section title="Semantic tokens" description="These switch values in dark mode. Prefer them in all component styles.">
        <DocTable columns={["Token", "Use for"]}>
          <For each={semantic}>
            {([token, use]) => (
              <tr>
                <td><span class="colors__dot" style={{ background: `var(${token})` }} /><code>{token}</code></td>
                <td>{use}</td>
              </tr>
            )}
          </For>
        </DocTable>
      </Section>

      <Section title="In context" description="Status messages pair a soft background, a solid border and the matching text token.">
        <Example
          layout="column"
          align="stretch"
          lang="css"
          code={`.info    { background: var(--ds-primary-soft); border: 1px solid var(--ds-primary); }
.success { background: var(--ds-success-soft); border: 1px solid var(--ds-success); color: var(--ds-success-text); }
.warning { background: var(--ds-warning-soft); border: 1px solid var(--ds-warning); color: var(--ds-warning-text); }
.error   { background: var(--ds-danger-soft); border: 1px solid var(--ds-danger); color: var(--ds-danger-text); }`}
        >
          <div class="colors__alert" style={{ background: "var(--ds-primary-soft)", "border-color": "var(--ds-primary)" }}>Info: your draft was saved.</div>
          <div class="colors__alert" style={{ background: "var(--ds-success-soft)", "border-color": "var(--ds-success)", color: "var(--ds-success-text)" }}>Success: deployment finished.</div>
          <div class="colors__alert" style={{ background: "var(--ds-warning-soft)", "border-color": "var(--ds-warning)", color: "var(--ds-warning-text)" }}>Warning: your trial ends in 3 days.</div>
          <div class="colors__alert" style={{ background: "var(--ds-danger-soft)", "border-color": "var(--ds-danger)", color: "var(--ds-danger-text)" }}>Error: payment failed.</div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Use semantic tokens in components; reference palette steps only when defining new semantics.</li>
          <li>Never rely on color alone to convey state; pair it with an icon or label.</li>
          <li>Keep text contrast at 4.5:1 or higher against its background.</li>
          <li>Reserve danger and success for status, not decoration.</li>
          <li>Use soft variants for backgrounds and the solid color for borders and icons.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
