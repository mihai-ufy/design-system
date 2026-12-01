import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Badge } from "../../../components/Badge";
import { Scroller } from "../../../components/Scroller";
import "./Scroller.css";

const props: PropRow[] = [
  ["orientation", '"vertical" | "horizontal"', '"vertical"', "Scroll direction."],
  ["label", "string", "-", "Accessible name of the scroll region."],
  ["class", "string", "-", "Extra class names."],
];
const items = Array.from({ length: 20 }, (_, i) => i + 1);

export default function ScrollerPage() {
  return (
    <PageShell title="Scroller" section="Components" description="A scroll container that fades its edges to hint that more content is available.">
      <Example align="stretch" class="scr__canvas" code={`<Scroller label="Items" style={{ height: "160px" }}>
  <For each={items}>{(n) => <p>Item {n}</p>}</For>
</Scroller>`}>
        <Scroller label="Items" class="scr__box" style={{ height: "160px" }}>
          <For each={items}>{(n) => <p class="scr__item">Item {n}</p>}</For>
        </Scroller>
      </Example>

      <Section title="Usage">
        <Code code={`import { Scroller } from "design-system";

<Scroller label="Items" style={{ height: "160px" }}>…</Scroller>`} />
      </Section>

      <Section title="Horizontal" description={<>Set <code>orientation="horizontal"</code> for rows that overflow sideways.</>}>
        <Example align="stretch" class="scr__canvas" code={`<Scroller orientation="horizontal" label="Chips">
  <div style={{ display: "flex", width: "max-content" }}>
    <For each={items}>{(n) => <Badge tone="outline">Chip {n}</Badge>}</For>
  </div>
</Scroller>`}>
          <Scroller orientation="horizontal" label="Chips">
            <div class="scr__chips"><For each={items}>{(n) => <Badge tone="outline">Chip {n}</Badge>}</For></div>
          </Scroller>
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
          <li>Provide <code>label</code> so the region is named.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
