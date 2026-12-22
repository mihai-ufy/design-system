import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Separator } from "../../../../packages/core/src/components/Separator";
import "./Separator.css";

const props: PropRow[] = [
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Direction of the line. Vertical fills the height of a flex row. Any other value reads as \"horizontal\"."],
  ["decorative", "boolean", "true", "When true renders role=\"none\". Set false for role=\"separator\" (with aria-orientation when vertical). Only the boolean false counts."],
  ["class", "string", "-", "Extra class names. A non-string class draws none."],
  ["...rest", "div attributes", "-", "Forwarded to the div: aria-label, id, style, data-* and so on. Children are not rendered."],
];

export default function SeparatorPage() {
  return (
    <PageShell title="Separator" section="Components" description="Visually or semantically divides content, horizontally or vertically.">
      <Example code={`<div style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
  <strong>Design System</strong>
  <span>Accessible, themeable components.</span>
  <Separator />
  <div style={{ display: "flex", "align-items": "center", gap: "16px", height: "24px" }}>
    <span>Blog</span><Separator orientation="vertical" />
    <span>Docs</span><Separator orientation="vertical" />
    <span>Source</span>
  </div>
</div>`}>
        <div class="sep__card">
          <strong>Design System</strong>
          <span class="sep__muted">Accessible, themeable components.</span>
          <Separator />
          <div class="sep__inline"><span>Blog</span><Separator orientation="vertical" /><span>Docs</span><Separator orientation="vertical" /><span>Source</span></div>
        </div>
      </Example>

      <Section title="Usage">
        <Code code={`import { Separator } from "@neaguio/design-system";

<Separator />`} />
      </Section>

      <Section title="Vertical" description="Splits inline items such as nav links; it fills the height of a flex row.">
        <Example code={`<div style={{ display: "flex", "align-items": "center", gap: "16px", height: "24px" }}>
  <span>Blog</span><Separator orientation="vertical" />
  <span>Docs</span><Separator orientation="vertical" />
  <span>Source</span>
</div>`}>
          <div class="sep__inline">
            <span>Blog</span><Separator orientation="vertical" />
            <span>Docs</span><Separator orientation="vertical" />
            <span>Source</span>
          </div>
        </Example>
      </Section>

      <Section title="Semantic" description={<>Set <code>decorative={"{false}"}</code> when the division matters to non-visual users.</>}>
        <Example layout="column" class="sep__canvas" code={`<span>Section one</span>
<Separator decorative={false} aria-label="End of section one" />
<span>Section two</span>`}>
          <span>Section one</span>
          <Separator decorative={false} aria-label="End of section one" />
          <span>Section two</span>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it to group related content or split inline items such as nav links.", "Prefer spacing alone when grouping is already clear."]}
          dont={["Use it as a border for a container; style the container instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Decorative by default: <code>role="none"</code>, ignored by assistive tech.</li>
          <li>With <code>decorative={"{false}"}</code> it renders <code>role="separator"</code>; vertical adds <code>aria-orientation="vertical"</code> (horizontal is the implicit default).</li>
          <li>Use semantic separators only when the division is meaningful to non-visual users.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
