import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Marker, MarkerIcon, MarkerContent } from "../../../../packages/core/src/components/ai/Marker";
import { Icon } from "../../../../packages/icons/src/icons";

const markerProps: PropRow[] = [
  ["variant", '"default" | "border" | "separator"', '"default"', "Inline note, note with bottom rule, or centred label between rules. An unknown variant reads as default; blank children draw nothing."],
  ["role", "string", "-", 'None by default. Use role="status" for live progress markers.'],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the <div>."],
];

const iconProps: PropRow[] = [
  ["children", "JSX.Element", "-", "Decorative icon, always aria-hidden; an svg is drawn at 14px."],
  ["class / …", "string / span attributes", "-", "Extra class names; other attributes go on the <span>."],
];

const contentProps: PropRow[] = [
  ["shimmer", "boolean", "false", "Sweeps a highlight across the text for work in progress (plain muted text under reduced motion)."],
  ["children", "JSX.Element", "-", "The marker text."],
  ["class / …", "string / span attributes", "-", "Extra class names; other attributes go on the <span>."],
];

export default function MarkerPage() {
  return (
    <PageShell title="Marker" section="AI Elements" description="Adds inline status updates, system notes and labeled dividers to a conversation timeline.">
      <Example align="stretch" layout="column" code={`<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
<Marker>
  <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
  <MarkerContent>Conversation resumed</MarkerContent>
</Marker>
<Marker role="status">
  <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
  <MarkerContent shimmer>Searching the web</MarkerContent>
</Marker>`}>
        <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
        <Marker><MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon><MarkerContent>Conversation resumed</MarkerContent></Marker>
        <Marker role="status"><MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon><MarkerContent shimmer>Searching the web</MarkerContent></Marker>
      </Example>

      <Section title="Usage">
        <Code code={`import { Marker, MarkerIcon, MarkerContent } from "@neaguio/design-system";
import { Icon } from "@neaguio/design-system-icons";

<Marker>
  <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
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
        <Example align="stretch" layout="column" code={`<Marker>
  <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
  <MarkerContent>Conversation resumed</MarkerContent>
</Marker>
<Marker variant="border">
  <MarkerContent>Model switched to Sonnet</MarkerContent>
</Marker>`}>
          <Marker><MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon><MarkerContent>Conversation resumed</MarkerContent></Marker>
          <Marker variant="border"><MarkerContent>Model switched to Sonnet</MarkerContent></Marker>
        </Example>
      </Section>

      <Section title="Narrow hosts and long words" description={<>Labels break unbreakable words inside themselves instead of spilling past a narrow host.</>}>
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Marker variant="separator"><MarkerContent>averylongunbreakablewordthatmustbreak</MarkerContent></Marker>
  <Marker>
    <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
    <MarkerContent>averylongunbreakabletokenthatmustbreaktoo</MarkerContent>
  </Marker>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Marker variant="separator"><MarkerContent>averylongunbreakablewordthatmustbreak</MarkerContent></Marker>
            <Marker>
              <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
              <MarkerContent>averylongunbreakabletokenthatmustbreaktoo</MarkerContent>
            </Marker>
          </div>
        </Example>
      </Section>

      <Section title="Status" description={<>Use <code>role="status"</code> with <code>shimmer</code> for work in progress.</>}>
        <Example align="stretch" layout="column" code={`<Marker role="status">
  <MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon>
  <MarkerContent shimmer>Searching the web</MarkerContent>
</Marker>`}>
          <Marker role="status"><MarkerIcon><Icon name="clock" size="xs" /></MarkerIcon><MarkerContent shimmer>Searching the web</MarkerContent></Marker>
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
          <li>Markers have no role unless you pass one: labeled dividers do not use <code>role="separator"</code>, so the text is announced; the rules are CSS only.</li>
          <li>Icons are always <code>aria-hidden</code>.</li>
          <li>Shimmer stops under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Marker"><PropsTable rows={markerProps} /></SubSection>
        <SubSection title="MarkerIcon"><PropsTable rows={iconProps} /></SubSection>
        <SubSection title="MarkerContent"><PropsTable rows={contentProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
