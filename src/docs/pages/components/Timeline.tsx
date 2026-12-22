import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineOppositeContent, TimelineSeparator } from "../../../../packages/core/src/components/Timeline";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { check, clock } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["position", '"right" | "left" | "alternate" | "alternate-reverse"', '"right"', "Which side the content sits on, the rail on the other. \"right\" puts the rail on the left; \"left\" swaps them. \"alternate\" puts content on the right for odd items and on the left for even ones; \"alternate-reverse\" starts on the left. An opposite block always sits on the other side of the rail. Any other value reads as \"right\"."],
  ["size", '"small" | "large"', '"large"', "Dot size for every item without its own `size`: 32px large, 24px small. Any other value reads as \"large\"."],
  ["aria-label", "string", "-", "Accessible name of the timeline. A blank or non-string name draws no attribute."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "ol attributes", "-", "Forwarded to the root `<ol>`; `id`, `data-*` and `aria-*` included."],
  ["TimelineItem.size", '"small" | "large"', "Timeline's `size`", "Dot size for this item only. Absent or any other value inherits the `Timeline`'s `size`."],
  ["TimelineDot.variant", '"filled" | "outlined"', '"filled"', "Filled colours the whole dot; outlined keeps the surface fill and colours only the ring. Any other value reads as \"filled\"."],
  ["TimelineDot.color", '"inherit" | "primary" | "secondary" | "info" | "success" | "error" | "warning" | "grey"', '"inherit"', "Dot colour. Any other value reads as \"inherit\"."],
  ["TimelineSeparator", "-", "-", "The rail: a `TimelineDot` with a `TimelineConnector` above and below it. The connector at the top of the first item and at the bottom of the last are hidden. Blank content draws nothing."],
  ["TimelineConnector", "-", "-", "The vertical line joining two dots. Purely visual (`aria-hidden`)."],
  ["TimelineContent", "-", "-", "The main block of an item, on the content side of the rail. Blank content draws nothing."],
  ["TimelineOppositeContent", "-", "-", "The secondary block on the other side of the rail — typically a date or time, drawn muted. Blank content draws nothing."],
];

function Basic() {
  return (
    <Timeline aria-label="Order history" style={{ "max-width": "420px" }}>
      <TimelineItem>
        <TimelineSeparator>
          <TimelineDot color="primary" />
          <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent>
          <strong>Order placed</strong>
          <p style={{ margin: 0 }}>Your order was confirmed.</p>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineSeparator>
          <TimelineConnector />
          <TimelineDot color="success"><Icon name="check" fallback={check} size="xs" /></TimelineDot>
          <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent>
          <strong>Shipped</strong>
          <p style={{ margin: 0 }}>Your package is on its way.</p>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineSeparator>
          <TimelineConnector />
          <TimelineDot variant="outlined" color="grey" />
        </TimelineSeparator>
        <TimelineContent>
          <strong>Delivered</strong>
          <p style={{ margin: 0 }}>Waiting for the courier.</p>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  );
}

function Alternating() {
  return (
    <Timeline position="alternate" aria-label="Release history" style={{ "max-width": "560px" }}>
      <TimelineItem>
        <TimelineOppositeContent>2026-01-12</TimelineOppositeContent>
        <TimelineSeparator>
          <TimelineDot color="primary" />
          <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent><strong>v0.6.0</strong> — workspace split</TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineOppositeContent>2026-02-03</TimelineOppositeContent>
        <TimelineSeparator>
          <TimelineConnector />
          <TimelineDot color="success" />
          <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent><strong>v0.6.1</strong> — bug fixes</TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineOppositeContent>2026-03-20</TimelineOppositeContent>
        <TimelineSeparator>
          <TimelineConnector />
          <TimelineDot variant="outlined" color="info"><Icon name="clock" fallback={clock} size="xs" /></TimelineDot>
        </TimelineSeparator>
        <TimelineContent><strong>v0.7.0</strong> — in progress</TimelineContent>
      </TimelineItem>
    </Timeline>
  );
}

export default function TimelinePage() {
  return (
    <PageShell title="Timeline" section="Components" description="A chronological sequence of events on a rail of dots and connectors — MUI's Timeline, in this system.">
      <Example code={`<Timeline>
  <TimelineItem>
    <TimelineSeparator><TimelineDot color="primary" /><TimelineConnector /></TimelineSeparator>
    <TimelineContent><strong>Order placed</strong></TimelineContent>
  </TimelineItem>
</Timeline>`}>
        <Basic />
      </Example>

      <Section title="Usage">
        <Example code={`import { Timeline, TimelineItem, TimelineSeparator, TimelineDot, TimelineConnector, TimelineContent } from "@neaguio/design-system";

<Timeline aria-label="Order history">
  <TimelineItem>
    <TimelineSeparator>
      <TimelineDot color="primary" />
      <TimelineConnector />
    </TimelineSeparator>
    <TimelineContent><strong>Order placed</strong></TimelineContent>
  </TimelineItem>
</Timeline>`}>
          <Basic />
        </Example>
        <p>An item is a separator plus a content block, with an optional opposite block (usually a date) on the other side of the rail. Put the parts in any DOM order — the rail always sits between them. The connector at the top of the first item and at the bottom of the last are hidden, so the line runs only between dots.</p>
      </Section>

      <Section title="Positions and opposite content">
        <Example code={`<Timeline position="alternate" aria-label="Release history">
  <TimelineItem>
    <TimelineOppositeContent>2026-01-12</TimelineOppositeContent>
    <TimelineSeparator><TimelineDot color="primary" /><TimelineConnector /></TimelineSeparator>
    <TimelineContent><strong>v0.6.0</strong></TimelineContent>
  </TimelineItem>
</Timeline>`}>
          <Alternating />
        </Example>
        <p><code>position="right"</code> (the default) puts the rail on the left, <code>"left"</code> on the right. <code>"alternate"</code> flips the content side on every item — the opposite block stays on the other side of the rail — and <code>"alternate-reverse"</code> starts flipped.</p>
      </Section>

      <Section title="Dot colours, variants and sizes">
        <Example code={`<TimelineDot color="primary" />
<TimelineDot color="success"><Icon name="check" fallback={check} size="xs" /></TimelineDot>
<TimelineDot variant="outlined" color="grey" />
<Timeline size="small">…</Timeline>`}>
          <div style={{ display: "flex", gap: "var(--ds-space-6)", "align-items": "center", "flex-wrap": "wrap" }}>
            <TimelineDot color="primary" />
            <TimelineDot color="success"><Icon name="check" fallback={check} size="xs" /></TimelineDot>
            <TimelineDot color="error" />
            <TimelineDot color="warning" />
            <TimelineDot variant="outlined" color="info" />
            <TimelineDot variant="outlined" color="grey" />
            <TimelineDot />
            <Timeline size="small"><TimelineItem><TimelineSeparator><TimelineDot color="primary" /></TimelineSeparator><TimelineContent>Small dot (24px)</TimelineContent></TimelineItem></Timeline>
          </div>
        </Example>
        <p>Dots are filled by default; <code>variant="outlined"</code> keeps the surface fill and colours only the ring. Colour is status, not emphasis — keep one primary dot per timeline. <code>size="small"</code> on the <code>Timeline</code> shrinks every dot to 24px; an item's own <code>size</code> overrides it.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use a Timeline for history: order status, releases, activity — events in chronological order.", "Put dates in `TimelineOppositeContent` so the content stays readable.", "Use dot colours for status, not decoration, and keep one primary dot per timeline."]}
          dont={["Use a Timeline for steps the reader can act on — that is `Stepper`'s job.", "Nest a Timeline inside a TimelineItem; the rail would fight the parent's.", "Put interactive controls in `TimelineContent`; a timeline reads, it does not navigate."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root is an ordered list of items, so screen readers announce the sequence and its order.</li>
          <li>Connectors are decorative (<code>aria-hidden</code>) and the dots carry no hidden text: the content names each event.</li>
          <li>Give a timeline an <code>aria-label</code> when its history is not obvious from the page.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
