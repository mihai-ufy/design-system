import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Paper } from "../../../../packages/core/src/components/Paper";

const props: PropRow[] = [
  ["variant", '"elevation" | "outlined"', '"elevation"', "Shadow (with `elevation`) or a border only, which ignores `elevation`. Any other value reads as \"elevation\"."],
  ["elevation", "number", "1", "Shadow strength on MUI's 0–24 scale, bucketed onto the three `--ds-shadow-*` steps (1–2 small, 3–8 medium, 9–24 large; 0 is flat). Non-numbers read as 1; out-of-range values clamp."],
  ["square", "boolean", "false", "Square corners instead of `--ds-radius-lg`. Only boolean `true` counts."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and event handlers included."],
];

export default function PaperPage() {
  return (
    <PageShell title="Paper" section="Components" description="A plain elevated surface — surface background with a shadow, or a border when outlined. No title, footer or padding: the elevation itself is the point — MUI's Paper, in this system.">
      <Example code={`<Paper elevation={3}>
  <p>An elevated surface. The shadow grows with elevation.</p>
</Paper>`}>
        <Paper elevation={3}><p style={{ margin: "var(--ds-space-4)" }}>An elevated surface. The shadow grows with <code>elevation</code>.</p></Paper>
      </Example>

      <Section title="Usage">
        <Example code={`import { Paper } from "@neaguio/design-system";

<Paper elevation={1}>Subtle lift for a grouped block.</Paper>
<Paper elevation={8}>A floating panel, further from the page.</Paper>
<Paper variant="outlined">A border, no shadow — use it when shadows would clutter.</Paper>`}>
          <div style={{ display: "flex", "flex-direction": "column", gap: "var(--ds-space-4)" }}>
            <Paper elevation={1}><p style={{ margin: "var(--ds-space-4)" }}><strong>elevation={1}</strong> — subtle lift</p></Paper>
            <Paper elevation={8}><p style={{ margin: "var(--ds-space-4)" }}><strong>elevation={8}</strong> — floating panel</p></Paper>
            <Paper variant="outlined"><p style={{ margin: "var(--ds-space-4)" }}><strong>outlined</strong> — border, no shadow</p></Paper>
            <Paper square elevation={2}><p style={{ margin: "var(--ds-space-4)" }}><strong>square</strong> — flush corners</p></Paper>
          </div>
        </Example>
        <p>Paper is bare: it sets no padding, so give its children their own margins, or wrap them in a <code>Stack</code> with a <code>gap</code>. For titled, grouped content with an optional footer use <code>Card</code> instead — cards stay flat and bordered, Paper carries the shadow.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Raise `elevation` only as the surface floats further from the page (dialogs above menus above content).", "Use `outlined` when many surfaces sit side by side and shadows would blur them together."]}
          dont={["Nest Papers at rising elevations — one surface per level, and let the content inside decide the next.", "Reach for Paper for titled content; that is `Card`'s job."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Paper is a plain <code>div</code>: the elevation carries no semantics, so headings and landmarks inside do the announcing.</li>
          <li>Tab order follows DOM order; the shadow never changes focus order.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
