import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Masonry } from "../../../../packages/core/src/components/Masonry";

const props: PropRow[] = [
  ["cols", "number", "1", "Base column count at every width, until a breakpoint level overrides it. Anything outside 1–12 reads as no base."],
  ["xs", "number", "—", "Columns below 640px; overrides `cols` at this level. Default: `cols`, else 1. Anything outside 1–12 reads as unset."],
  ["sm", "number", "—", "Columns from 640px up, until a larger breakpoint overrides it. Default: the level below, else 2. Anything outside 1–12 reads as unset."],
  ["md", "number", "—", "Columns from 768px up, until a larger breakpoint overrides it. Default: the level below, else 3. Anything outside 1–12 reads as unset."],
  ["lg", "number", "—", "Columns from 1024px up, until a larger breakpoint overrides it. Default: the level below, else 4. Anything outside 1–12 reads as unset."],
  ["xl", "number", "—", "Columns from 1280px up. Default: the level below, else 5. Anything outside 1–12 reads as unset."],
  ["spacing", "number", "12", "Gap between columns and between stacked children, in pixels. Non-numbers read as 12; values clamp to 0–48."],
  ["children", "JSX.Element", "-", "Children laid out at their natural heights. Blank or empty children draw nothing."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and event handlers included."],
];

const card = (title: string, lines: number) => (
  <div style={{ background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)", padding: "var(--ds-space-4)" }}>
    <strong>{title}</strong>
    <p style={{ margin: "var(--ds-space-2) 0 0" }}>{Array.from({ length: lines }, () => "A natural-height card.").join(" ")}</p>
  </div>
);

export default function MasonryPage() {
  return (
    <PageShell title="Masonry" section="Components" description="A masonry layout — children flow through CSS columns at their natural heights, so a tall card never stretches its neighbours. MUI's Masonry, in this system.">
      <Example code={`<Masonry>
  <Card>…</Card>
  <Card>…</Card>
  <Card>…</Card>
</Masonry>`}>
        <Masonry>
          {card("Short", 1)}
          {card("Tall", 4)}
          {card("Medium", 2)}
          {card("Tall again", 3)}
          {card("Short again", 1)}
          {card("Medium again", 2)}
        </Masonry>
      </Example>

      <Section title="Usage">
        <Example code={`<Masonry xs={1} sm={2} md={3} lg={4}>
  …
</Masonry>`}>
          <Masonry xs={1} sm={2} md={3} lg={4}>
            {card("One", 2)}
            {card("Two", 3)}
            {card("Three", 1)}
            {card("Four", 4)}
          </Masonry>
        </Example>
        <p>Column counts are mobile-first: <code>cols</code> is the base and each breakpoint overrides it from that width up. Without any of them the counts default to 1, 2, 3, 4 and 5 at <code>xs</code>, <code>sm</code>, <code>md</code>, <code>lg</code> and <code>xl</code>. <code>spacing</code> is the gap in pixels, between columns and between stacked children.</p>
        <p>For image tiles fed by an <code>items</code> array, use <code>ImageList</code> with <code>variant="masonry"</code> — it draws the captions and link behaviour for images. Masonry takes any element as a child.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use Masonry when cards, articles or media blocks have uneven natural heights.", "Let the default 1/2/3/4/5 counts stand unless the content wants more or fewer columns."]}
          dont={["Use Masonry for rows that should line up — that is Grid's fixed-track job.", "Put a Masonry inside a Masonry; one column flow per region keeps the order readable."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root is a plain <code>div</code>: it adds no role, so the children announce themselves in DOM order.</li>
          <li>CSS columns are visual only — tab order and reading order follow the DOM, not the columns.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
