import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Container } from "../../../../packages/core/src/components/Container";

const cell = { border: "1px solid var(--ds-border)", borderRadius: "var(--ds-radius-md)", padding: "var(--ds-space-4)", background: "var(--ds-surface)", color: "var(--ds-text)" } as const;

const props: PropRow[] = [
  ["maxWidth", '"sm" | "md" | "lg" | "xl" | false', "false", "Cap the width at a breakpoint (sm 640px, md 768px, lg 1024px, xl 1280px) and center the container. `false` is fluid: full width with gutters only. Any other value reads as `false`."],
  ["disableGutters", "boolean", "false", "No horizontal gutter padding. Only boolean `true` counts."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and event handlers included."],
];

export default function ContainerPage() {
  return (
    <PageShell title="Container" section="Components" description="A page-width wrapper: gutters on both sides, capped and centered at a breakpoint — MUI's Container, in this system.">
      <Example code={`<Container maxWidth="lg">
  <h2>Page heading</h2>
  <p>Content stays inside the lg cap and centers on wide screens.</p>
</Container>`}>
        <Container maxWidth="lg">
          <div style={cell}><strong>maxWidth="lg"</strong> — capped at 1024px and centered, with a gutter on each side.</div>
        </Container>
      </Example>

      <Section title="Usage">
        <Example code={`import { Container } from "@neaguio/design-system";

<Container maxWidth="md" disableGutters>
  Edge-to-edge content, still capped at 768px.
</Container>`}>
          <Container maxWidth="md" disableGutters>
            <div style={cell}><strong>maxWidth="md"</strong>, <code>disableGutters</code> — the cap still applies; the side padding is gone.</div>
          </Container>
        </Example>
        <p>With no <code>maxWidth</code> the container is fluid: it fills its parent and only the <code>--ds-grid-gutter</code> padding keeps content off the edges. Put a <code>Grid</code> inside for a 12-column arrangement, or a <code>Stack</code> for a single row or column.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Pick one maxWidth per page and keep it consistent.", "Use `disableGutters` only when the content bleeds to the container's edge by design."]}
          dont={["Nest Containers — the inner gutters just double the padding.", "Cap every section separately; cap the page once and let sections share the width."]}
        />
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
