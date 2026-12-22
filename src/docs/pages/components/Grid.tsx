import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Container } from "../../../../packages/core/src/components/Container";
import { Grid, GridItem } from "../../../../packages/core/src/components/Grid";

const cell = { border: "1px solid var(--ds-border)", borderRadius: "var(--ds-radius-md)", padding: "var(--ds-space-4)", background: "var(--ds-surface)", color: "var(--ds-text)", minHeight: "48px" } as const;

const props: PropRow[] = [
  ["columns", "number", "12", "Number of equal columns in the track list. A non-integer or a value outside 1…24 reads as 12."],
  ["spacing", "number", "0", "Gap between tracks, a whole number of `--ds-space-2` (8px) steps — `spacing={2}` is the `--ds-grid-gutter`. A non-integer or a value outside 0…12 reads as 0."],
  ["justify", '"start" | "center" | "end" | "between" | "around" | "evenly"', '"start"', "Track alignment across the row. An unknown value reads as `\"start\"`."],
  ["align", '"start" | "center" | "end" | "stretch"', '"stretch"', "Cross-axis alignment of items. An unknown value reads as `\"stretch\"`."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and event handlers included."],
];
const itemProps: PropRow[] = [
  ["xs", "number", "-", "`GridItem` only: columns spanned below `sm`. A whole 1…12; anything else leaves the item full-width at this level."],
  ["sm", "number", "-", "`GridItem` only: columns spanned from 640px up, until a larger breakpoint overrides it."],
  ["md", "number", "-", "`GridItem` only: columns spanned from 768px up, until a larger breakpoint overrides it."],
  ["lg", "number", "-", "`GridItem` only: columns spanned from 1024px up, until a larger breakpoint overrides it."],
  ["xl", "number", "-", "`GridItem` only: columns spanned from 1280px up."],
];

export default function GridPage() {
  return (
    <PageShell title="Grid" section="Components" description="A 12-column CSS grid: equal tracks with a spacing gap, and GridItem cells that span whole columns mobile-first — MUI's Grid, in this system.">
      <Example code={`<Grid spacing={2}>
  <GridItem xs={12} md={6}><div>Left</div></GridItem>
  <GridItem xs={12} md={6}><div>Right</div></GridItem>
</Grid>`}>
        <Grid spacing={2}>
          <GridItem xs={12} md={6}><div style={cell}>Left — full width below md, half from 768px up</div></GridItem>
          <GridItem xs={12} md={6}><div style={cell}>Right — full width below md, half from 768px up</div></GridItem>
        </Grid>
      </Example>

      <Section title="Usage">
        <Example code={`import { Container, Grid, GridItem } from "@neaguio/design-system";

<Container maxWidth="lg">
  <Grid spacing={2}>
    <GridItem xs={12} sm={6} lg={4}>A</GridItem>
    <GridItem xs={12} sm={6} lg={4}>B</GridItem>
    <GridItem xs={12} lg={4}>C</GridItem>
  </Grid>
</Container>`}>
          <Container maxWidth="lg">
            <Grid spacing={2}>
              <GridItem xs={12} sm={6} lg={4}><div style={cell}>A</div></GridItem>
              <GridItem xs={12} sm={6} lg={4}><div style={cell}>B</div></GridItem>
              <GridItem xs={12} lg={4}><div style={cell}>C — full width until lg, then a third</div></GridItem>
            </Grid>
          </Container>
        </Example>
        <p>Spans are mobile-first: a level applies from its breakpoint up until a larger one overrides it, and below the first level set an item spans all columns. An item with only <code>md={6}</code> therefore stacks on phones and halves on tablets and up.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Start from the phone layout (often `xs={12}`) and add spans as the viewport grows.", "Use `spacing` for the gap instead of margins on items, so tracks stay aligned."]}
          dont={["Use Grid for a single row or column — that is `Stack`'s job.", "Set fractional spans; spans are whole columns, 1…12."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Grid and GridItem are plain <code>div</code>s: the layout carries no semantics, so headings and landmarks inside the cells do the announcing.</li>
          <li>Tab order follows DOM order, which is also the visual order on every breakpoint.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
        <PropsTable rows={itemProps} />
      </Section>
    </PageShell>
  );
}
