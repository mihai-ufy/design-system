import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Bubble, BubbleContent, BubbleReactions, BubbleGroup } from "../../../components/ai/Bubble";
import { Icon } from "../../../icons";

const variants = ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const;

const bubbleProps: PropRow[] = [
  ["variant", "BubbleVariant", '"default"', 'Visual style: "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive". Ghost is unframed and drops the 80% max-width.'],
  ["align", '"start" | "end"', '"start"', "Side of the container the bubble sits on."],
  ["class", "string", "-", "Extra class names."],
];

const contentProps: PropRow[] = [
  ["href", "string", "-", "Renders an anchor instead of a div, making the bubble a link."],
  ["class", "string", "-", "Extra class names."],
];

const reactionsProps: PropRow[] = [
  ["side", '"top" | "bottom"', '"bottom"', "Edge of the bubble the reactions overlap."],
  ["align", '"start" | "end"', '"end"', "Horizontal anchor along the bubble edge."],
  ["aria-label", "string", "-", "Accessible name of the reactions group."],
];

const groupProps: PropRow[] = [
  ["aria-label", "string", "-", "Accessible name, e.g. the sender. Renders role=\"group\"."],
  ["class", "string", "-", "Extra class names."],
];

export default function BubblePage() {
  return (
    <PageShell title="Bubble" section="AI Elements" description="A chat message surface that sizes to its content, up to 80% of the container width.">
      <Example align="stretch" layout="column" code={`<Bubble variant="secondary">
  <BubbleContent>How can I help today?</BubbleContent>
</Bubble>`}>
        <Bubble variant="secondary"><BubbleContent>How can I help today?</BubbleContent></Bubble>
      </Example>

      <Section title="Usage">
        <Code code={`import { Bubble, BubbleContent } from "@mihai-ufy/design-system";

<Bubble align="end">
  <BubbleContent>Summarise this document.</BubbleContent>
</Bubble>`} />
      </Section>

      <Section title="Variants" description="Seven surfaces, from solid to unframed.">
        <Example align="stretch" layout="column" code={`<Bubble variant="secondary"><BubbleContent>secondary bubble</BubbleContent></Bubble>
<Bubble variant="outline"><BubbleContent>outline bubble</BubbleContent></Bubble>
…`}>
          <For each={variants}>{(v) => (
            <Bubble variant={v}><BubbleContent>{v} bubble</BubbleContent></Bubble>
          )}</For>
        </Example>
      </Section>

      <Section title="Alignment" description={<>Use <code>align="end"</code> for the current user.</>}>
        <Example align="stretch" layout="column" code={`<Bubble variant="secondary"><BubbleContent>How can I help today?</BubbleContent></Bubble>
<Bubble align="end"><BubbleContent>Summarise this document.</BubbleContent></Bubble>`}>
          <Bubble variant="secondary"><BubbleContent>How can I help today?</BubbleContent></Bubble>
          <Bubble align="end"><BubbleContent>Summarise this document.</BubbleContent></Bubble>
        </Example>
      </Section>

      <Section title="Reactions" description="BubbleReactions overlaps an edge of the bubble.">
        <Example align="stretch" layout="column" code={`<Bubble variant="secondary">
  <BubbleContent>Shipped the fix.</BubbleContent>
  <BubbleReactions aria-label="Reactions"><Icon name="thumbs-up" size="xs" label="Thumbs up" /><Icon name="heart" size="xs" label="Heart" /></BubbleReactions>
</Bubble>`}>
          <Bubble variant="secondary">
            <BubbleContent>Shipped the fix.</BubbleContent>
            <BubbleReactions aria-label="Reactions"><Icon name="thumbs-up" size="xs" label="Thumbs up" /><Icon name="heart" size="xs" label="Heart" /></BubbleReactions>
          </Bubble>
        </Example>
      </Section>

      <Section title="Group" description="Group consecutive bubbles from one sender.">
        <Example align="stretch" layout="column" code={`<BubbleGroup aria-label="Messages from Assistant">
  <Bubble variant="secondary"><BubbleContent>First message.</BubbleContent></Bubble>
  <Bubble variant="secondary"><BubbleContent>Second message.</BubbleContent></Bubble>
</BubbleGroup>`}>
          <BubbleGroup aria-label="Messages from Assistant">
            <Bubble variant="secondary"><BubbleContent>First message.</BubbleContent></Bubble>
            <Bubble variant="secondary"><BubbleContent>Second message.</BubbleContent></Bubble>
          </BubbleGroup>
        </Example>
      </Section>

      <Section title="Link" description={<>Give <code>BubbleContent</code> an <code>href</code> to make the bubble a link.</>}>
        <Example align="stretch" layout="column" code={`<Bubble variant="outline">
  <BubbleContent href="#">Open the full report</BubbleContent>
</Bubble>`}>
          <Bubble variant="outline"><BubbleContent href="#">Open the full report</BubbleContent></Bubble>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Use <code>align="end"</code> and the default variant for the current user.</>, "Group consecutive messages from the same sender with BubbleGroup."]}
          dont={["Use bubbles for long structured output; use ghost or a card."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Text colours use design tokens with sufficient contrast in light and dark themes.</li>
          <li>Link bubbles render a real anchor, focusable with a visible focus ring.</li>
          <li>BubbleGroup and BubbleReactions use <code>role="group"</code>; give them an <code>aria-label</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Bubble"><PropsTable rows={bubbleProps} /></SubSection>
        <SubSection title="BubbleContent"><PropsTable rows={contentProps} /></SubSection>
        <SubSection title="BubbleReactions"><PropsTable rows={reactionsProps} /></SubSection>
        <SubSection title="BubbleGroup"><PropsTable rows={groupProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
