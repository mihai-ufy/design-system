import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Badge } from "../../../../packages/core/src/components/Badge";
import { Scroller } from "../../../../packages/core/src/components/Scroller";
import "./Scroller.css";

const props: PropRow[] = [
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Scroll direction."],
  ["label", "string", "-", "Accessible name (aria-label) of the scroll region. An aria-label of your own is dropped; aria-labelledby is passed on."],
  ["class", "string", "-", "Extra class names on the root div."],
];
const items = Array.from({ length: 20 }, (_, i) => i + 1);

export default function ScrollerPage() {
  return (
    <PageShell title="Scroller" section="Components" description="A scroll container that fades its edges to hint that more content is available.">
      <Example align="stretch" code={`const items = Array.from({ length: 20 }, (_, i) => i + 1);

<Scroller label="Items" style={{ height: "160px" }}>
  <For each={items}>{(n) => <p>Item {n}</p>}</For>
</Scroller>`}>
        <Scroller label="Items" class="scr__box" style={{ height: "160px" }}>
          <For each={items}>{(n) => <p class="scr__item">Item {n}</p>}</For>
        </Scroller>
      </Example>

      <Section title="Usage">
        <Code code={`import { Scroller } from "@neaguio/design-system";

<Scroller label="Items" style={{ height: "160px" }}>…</Scroller>`} />
      </Section>

      <Section title="Horizontal" description={<>Set <code>orientation="horizontal"</code> for rows that overflow sideways.</>}>
        <Example align="stretch" code={`<Scroller orientation="horizontal" label="Chips">
  <div style={{ display: "flex", gap: "8px", width: "max-content" }}>
    <For each={items}>{(n) => <Badge tone="outline">Chip {n}</Badge>}</For>
  </div>
</Scroller>`}>
          <Scroller orientation="horizontal" label="Chips">
            <div class="scr__chips"><For each={items}>{(n) => <Badge tone="outline">Chip {n}</Badge>}</For></div>
          </Scroller>
        </Example>
      </Section>

      <Section title="Short and narrow" description="A short box still leaves its middle opaque, and a long unbreakable word breaks inside instead of being clipped by the hidden cross axis.">
        <Example code={`<div style={{ width: "200px" }}>
  <Scroller label="Short" style={{ height: "48px" }}>
    <p>Item one</p>
    <p>Item two</p>
    <p>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</p>
    <p>Item three</p>
    <p>Item four</p>
  </Scroller>
</div>`}>
          <div class="scr__narrow">
            <Scroller label="Short" style={{ height: "48px" }}>
              <p class="scr__item">Item one</p>
              <p class="scr__item">Item two</p>
              <p class="scr__item">supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</p>
              <p class="scr__item">Item three</p>
              <p class="scr__item">Item four</p>
            </Scroller>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Give it a bounded height or width."]}
          dont={["Nest scrollers in the same direction."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a focusable <code>region</code> so keyboard users can scroll with arrow keys.</li>
          <li>Provide <code>label</code> (or <code>aria-labelledby</code>) so the region is named; an <code>aria-label</code> of your own is dropped.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Also accepts every native div attribute, such as style for the height; role and tabindex stay region and 0.">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
