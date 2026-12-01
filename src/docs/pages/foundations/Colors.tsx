import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Colors.css";

const ramps: Record<string, string[]> = {
  Gray: ["0", "50", "100", "200", "300", "500", "700", "900"],
  Indigo: ["100", "300", "500", "600", "700"],
  Amber: ["100", "500", "600"],
  Red: ["100", "500", "600"],
  Green: ["100", "500", "600"],
};

const semantic: [string, string, string][] = [
  ["--ds-bg", "Page background", "App canvas behind surfaces"],
  ["--ds-surface", "Surface", "Cards, menus, modals, inputs"],
  ["--ds-border", "Border", "Dividers and component outlines"],
  ["--ds-text", "Text", "Primary copy and headings"],
  ["--ds-text-muted", "Muted text", "Secondary copy, captions, hints"],
  ["--ds-primary", "Primary", "Main actions, links, selected state"],
  ["--ds-primary-hover", "Primary hover", "Hover/pressed state of primary"],
  ["--ds-primary-soft", "Primary soft", "Tinted backgrounds for info"],
  ["--ds-danger", "Danger", "Destructive actions and errors"],
  ["--ds-danger-soft", "Danger soft", "Error backgrounds"],
  ["--ds-success", "Success", "Confirmation and positive status"],
  ["--ds-success-soft", "Success soft", "Success backgrounds"],
  ["--ds-focus", "Focus", "Keyboard focus ring"],
];

export default function ColorsPage() {
  return (
    <PageShell title="Colors" section="Foundations">
      <div class="colors">
        <p>
          Color is organised in two layers. Raw palette scales hold the actual values; semantic tokens
          give them a job. Components should only reach for semantic tokens so light and dark themes
          stay in sync.
        </p>

        <h2>Palette</h2>
        <p>Raw scales. Higher numbers are darker in the light theme.</p>
        <For each={Object.entries(ramps)}>
          {([name, steps]) => (
            <>
              <h3>{name}</h3>
              <div class="colors__ramp">
                <For each={steps}>
                  {(s) => (
                    <div class="colors__chip">
                      <div class="colors__swatch" style={{ background: `var(--ds-${name.toLowerCase()}-${s})` }} />
                      <div class="colors__meta">
                        <strong>{s}</strong>
                        <code>--ds-{name.toLowerCase()}-{s}</code>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </>
          )}
        </For>

        <h2>Semantic tokens</h2>
        <p>These switch values in dark mode. Prefer them in all component styles.</p>
        <table>
          <thead>
            <tr><th>Token</th><th>Role</th><th>Use for</th></tr>
          </thead>
          <tbody>
            <For each={semantic}>
              {([token, role, use]) => (
                <tr>
                  <td><span class="dot" style={{ background: `var(${token})` }} /><code>{token}</code></td>
                  <td>{role}</td>
                  <td>{use}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>

        <h2>In context</h2>
        <div class="colors__demo">
          <div class="colors__alert" style={{ background: "var(--ds-primary-soft)", "border-color": "var(--ds-primary)", color: "var(--ds-text)" }}>Info: your draft was saved.</div>
          <div class="colors__alert" style={{ background: "var(--ds-success-soft)", "border-color": "var(--ds-success)", color: "var(--ds-text)" }}>Success: deployment finished.</div>
          <div class="colors__alert" style={{ background: "var(--ds-danger-soft)", "border-color": "var(--ds-danger)", color: "var(--ds-text)" }}>Error: payment failed.</div>
        </div>

        <h2>Usage guidance</h2>
        <ul>
          <li>Use semantic tokens in components; reference palette steps only when defining new semantics.</li>
          <li>Never rely on color alone to convey state; pair it with an icon or label.</li>
          <li>Keep text contrast at 4.5:1 or higher against its background.</li>
          <li>Reserve danger and success for status, not decoration.</li>
          <li>Use soft variants for backgrounds and the solid color for borders and icons.</li>
        </ul>
      </div>
    </PageShell>
  );
}
