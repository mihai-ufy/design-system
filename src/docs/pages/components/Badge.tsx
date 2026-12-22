import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Badge, type BadgeProps } from "../../../../packages/core/src/components/Badge";

const tones: NonNullable<BadgeProps["tone"]>[] = ["neutral", "info", "success", "warning", "danger", "solid", "outline"];
const sizes: NonNullable<BadgeProps["size"]>[] = ["sm", "md", "lg"];

const props: PropRow[] = [
  ["tone", '"neutral" | "info" | "success" | "warning" | "danger" | "solid" | "outline"', '"neutral"', "Color treatment."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Badge size."],
  ["mono", "boolean", "false", "Use the monospace font, good for versions and counts."],
  ["class", "string", "-", "Extra class names."],
  ["children", "JSX.Element", "-", "Badge label."],
  ["...rest", "span attributes", "-", "id, title, role, aria-*, data-* and so on go to the <span>."],
];

export default function BadgePage() {
  return (
    <PageShell title="Badge" section="Components" description="A small label that conveys status, category or a count next to other content.">
      <Example code={`<Badge tone="success">Ready</Badge>`}>
        <Badge tone="success">Ready</Badge>
      </Example>

      <Section title="Usage">
        <Code code={`import { Badge } from "@neaguio/design-system";

<Badge tone="info" size="sm">Beta</Badge>`} />
      </Section>

      <Section title="Tones" description="Pick the tone by meaning, and use it consistently.">
        <Example code={`<Badge tone="neutral">neutral</Badge>
<Badge tone="info">info</Badge>
<Badge tone="success">success</Badge>
<Badge tone="warning">warning</Badge>
<Badge tone="danger">danger</Badge>
<Badge tone="solid">solid</Badge>
<Badge tone="outline">outline</Badge>`}>
          <For each={tones}>{(t) => <Badge tone={t}>{t}</Badge>}</For>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example code={`<Badge size="sm">sm</Badge>
<Badge size="md">md</Badge>
<Badge size="lg">lg</Badge>`}>
          <For each={sizes}>{(s) => <Badge size={s}>{s}</Badge>}</For>
        </Example>
      </Section>

      <Section title="Monospace" description="Good for versions, counts and branch names.">
        <Example code={`<Badge mono>v2.4.0</Badge>
<Badge mono tone="info">128</Badge>
<Badge mono tone="outline">main</Badge>`}>
          <Badge mono>v2.4.0</Badge><Badge mono tone="info">128</Badge><Badge mono tone="outline">main</Badge>
        </Example>
      </Section>

      <Section title="Long labels" description="A long unbreakable label breaks inside the pill instead of pushing its neighbours out of a narrow row.">
        <Example layout="column" code={`<div style={{ display: "flex", gap: "var(--ds-space-2)", "align-items": "center", width: "min(220px, 100%)" }}>
  <span>Branch</span>
  <Badge tone="info" size="sm">feature/very-long-unbreakable-branch-name-123456</Badge>
</div>`}>
          <div style={{ display: "flex", gap: "var(--ds-space-2)", "align-items": "center", width: "min(220px, 100%)" }}>
            <span>Branch</span>
            <Badge tone="info" size="sm">feature/very-long-unbreakable-branch-name-123456</Badge>
          </div>
          <Badge tone="danger">https://example.com/some/very-long-unbreakable-path</Badge>
        </Example>
      </Section>

      <Section title="In context">
        <Example layout="column" code={`<span>Deployment <Badge tone="success">Ready</Badge></span>
<span>Build <Badge tone="danger">Failed</Badge></span>`}>
          <span>Deployment <Badge tone="success">Ready</Badge></span>
          <span>Build <Badge tone="danger">Failed</Badge></span>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep labels to one or two words.", "Pair color with a clear text label.", "Use tones consistently for the same meaning."]}
          dont={["Use badges as buttons or links.", "Put sentences in a badge.", "Rely on color alone to convey status."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Badges are plain inline text and are not focusable. Status must be readable from the text, not only the color.</li>
          <li>For a count that changes dynamically, pass <code>role="status"</code> or <code>aria-live="polite"</code>, which are forwarded to the element.</li>
          <li>If the text is ambiguous out of context (such as "3"), add an <code>aria-label</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
