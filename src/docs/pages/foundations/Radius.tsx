import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
import "./Radius.css";

const tokens = [
  ["--ds-radius-xs", "2px", "Hairline details, focus rings, tags"],
  ["--ds-radius-sm", "4px", "Tags, badges, inline code, menu items"],
  ["--ds-radius-md", "6px", "Buttons, inputs, selects"],
  ["--ds-radius-panel", "8px", "Metadata cards, dropdowns, panels"],
  ["--ds-radius-lg", "12px", "Kit preview cards, search bar, featured sections"],
  ["--ds-radius-xl", "16px", "Large panels and hero surfaces"],
  ["--ds-radius-full", "9999px", "Chips, avatars, status dots, switches"],
];

export default function RadiusPage() {
  return (
    <PageShell
      title="Radius"
      section="Foundations"
      description="Corner radius sets how soft the interface feels; a small, fixed scale keeps shapes consistent across components."
    >
      <Section title="Scale">
        <Example align="stretch" class="rad__grid" label="Radius scale">
          <For each={tokens}>{(t) => (
            <div class="rad__cell">
              <div class="rad__swatch" style={{ "border-radius": `var(${t[0]})` }} />
              <strong>{t[0].replace("--ds-radius-", "")}</strong>
              <code>{t[1]}</code>
            </div>
          )}</For>
        </Example>
      </Section>

      <Section title="Tokens">
        <DocTable columns={["Token", "Value", "Use for"]}>
          <For each={tokens}>{(t) => (
            <tr><td><code>{t[0]}</code></td><td>{t[1]}</td><td>{t[2]}</td></tr>
          )}</For>
        </DocTable>
      </Section>

      <Section title="In context" description="Buttons, pills and cards each take the radius that suits their size.">
        <Example
          code={`.button { border-radius: var(--ds-radius-md); }
.pill   { border-radius: var(--ds-radius-full); }
.card   { border-radius: var(--ds-radius-lg); }`}
          lang="css"
        >
          <button class="rad__btn" type="button">Button</button>
          <span class="rad__pill">Pill</span>
          <div class="rad__card">Card</div>
        </Example>
      </Section>

      <Section title="Nesting" description="An inner element uses a smaller radius than its container so corners look concentric: inner radius is roughly the outer radius minus the padding between them.">
        <Example
          align="stretch"
          lang="css"
          code={`.outer { border-radius: var(--ds-radius-lg); padding: var(--ds-space-3); }
.inner { border-radius: var(--ds-radius-sm); }`}
        >
          <div class="rad__outer"><div class="rad__inner">Inner (sm) inside outer (lg)</div></div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Use one radius per component family.</li>
          <li>Reserve full for elements whose height is their diameter.</li>
          <li>Avoid mixing sharp and rounded corners in the same group.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
