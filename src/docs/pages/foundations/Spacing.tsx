import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
import "./Spacing.css";

const scale = [
  ["--ds-space-1", "4px", "Icon-to-label gaps, tight inline groups"],
  ["--ds-space-2", "8px", "Compact padding, gaps between related controls"],
  ["--ds-space-3", "12px", "Input padding, list item gaps"],
  ["--ds-space-4", "16px", "Default padding for cards and panels"],
  ["--ds-space-5", "20px", "Roomy control groups"],
  ["--ds-space-6", "24px", "Section padding, page gutters"],
  ["--ds-space-8", "32px", "Separation between sections"],
  ["--ds-space-10", "40px", "Large gaps inside hero sections"],
  ["--ds-space-12", "48px", "Page-level breathing room"],
  ["--ds-space-16", "64px", "Space between page bands"],
  ["--ds-space-20", "80px", "Marketing section padding"],
  ["--ds-space-24", "96px", "Hero and landing page padding"],
];

export default function SpacingPage() {
  return (
    <PageShell
      title="Spacing"
      section="Foundations"
      description="Spacing follows a 4px base unit; a small set of steps keeps layouts rhythmic and components related."
    >
      <Section title="Scale" description="Steps from 4px to 96px; most UI only needs space-1 to space-6.">
        <DocTable columns={["Token", "Value", "Preview", "Typical use"]}>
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
        </DocTable>
      </Section>

      <Section title="Gap" description="Use gap on flex and grid containers rather than margins on children.">
        <Example
          minHeight={160}
          lang="css"
          code={`.group {
  display: flex;
  gap: var(--ds-space-4);
}`}
        >
          <div class="sp-gap">
            <span class="sp-box">One</span><span class="sp-box">Two</span><span class="sp-box">Three</span>
          </div>
        </Example>
      </Section>

      <Section title="Padding" description={<>Outer padding (<code>--ds-space-6</code>) is larger than inner padding (<code>--ds-space-3</code>).</>}>
        <Example
          minHeight={160}
          lang="css"
          code={`.outer { padding: var(--ds-space-6); }
.inner { padding: var(--ds-space-3); }`}
        >
          <div class="sp-pad"><span>Nested content</span></div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Pick the nearest scale step; avoid one-off pixel values.</li>
          <li>Related items sit closer together than unrelated ones.</li>
          <li>Keep padding consistent across sibling components.</li>
          <li>Reference tokens, never hard-coded numbers, so spacing can be tuned centrally.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
