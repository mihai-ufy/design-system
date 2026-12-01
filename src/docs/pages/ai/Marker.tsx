import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Marker, MarkerIcon, MarkerContent } from "../../../components/ai/Marker";

const props: PropRow[] = [
  ["Marker: variant", '"default" | "border" | "separator"', '"default"', "Inline note, note with bottom rule, or centered label between rules."],
  ["Marker: role", "string", "-", 'Forwarded. Use role="status" for live progress markers.'],
  ["Marker: class", "string", "-", "Extra class names."],
  ["MarkerIcon", "children", "-", "Decorative icon slot, aria-hidden."],
  ["MarkerContent: shimmer", "boolean", "false", "Animates the text for streaming/in-progress (static under reduced motion)."],
];

const Dot = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="5" /><path d="M8 5.5V8l1.5 1.5" /></svg>
);

export default function MarkerPage() {
  return (
    <PageShell title="Marker" section="AI" description="Adds inline status updates, system notes and labeled dividers to a conversation timeline.">
      <Example align="stretch" layout="column" code={`<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>`}>
        <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
      </Example>

      <Section title="Usage">
        <Code code={`import { Marker, MarkerIcon, MarkerContent } from "design-system";

<Marker>
  <MarkerIcon><ClockIcon /></MarkerIcon>
  <MarkerContent>Conversation resumed</MarkerContent>
</Marker>`} />
      </Section>

      <Section title="Separator" description="A centred label between rules, for dates and unread boundaries.">
        <Example align="stretch" layout="column" code={`<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
<Marker variant="separator"><MarkerContent>New messages</MarkerContent></Marker>`}>
          <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
          <Marker variant="separator"><MarkerContent>New messages</MarkerContent></Marker>
        </Example>
      </Section>

      <Section title="Default and border" description="An inline note, optionally with a bottom rule.">
        <Example align="stretch" layout="column" code={`<Marker><MarkerIcon><ClockIcon /></MarkerIcon><MarkerContent>Conversation resumed</MarkerContent></Marker>
<Marker variant="border"><MarkerContent>Model switched to Sonnet</MarkerContent></Marker>`}>
          <Marker><MarkerIcon><Dot /></MarkerIcon><MarkerContent>Conversation resumed</MarkerContent></Marker>
          <Marker variant="border"><MarkerContent>Model switched to Sonnet</MarkerContent></Marker>
        </Example>
      </Section>

      <Section title="Status" description={<>Use <code>role="status"</code> with <code>shimmer</code> for work in progress.</>}>
        <Example align="stretch" layout="column" code={`<Marker role="status">
  <MarkerIcon><ClockIcon /></MarkerIcon>
  <MarkerContent shimmer>Searching the web</MarkerContent>
</Marker>`}>
          <Marker role="status"><MarkerIcon><Dot /></MarkerIcon><MarkerContent shimmer>Searching the web</MarkerContent></Marker>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use the separator variant for dates and unread boundaries.", <>Use <code>role="status"</code> for markers that update while work is in progress.</>]}
          dont={["Use it for user-actionable checkpoints; use Checkpoint.", "Rely on an icon alone; always include text."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Labeled dividers do not use <code>role="separator"</code>, so the text is announced; the rules are CSS only.</li>
          <li>Icons are <code>aria-hidden</code>.</li>
          <li>Shimmer stops under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
