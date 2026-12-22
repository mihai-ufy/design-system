import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Bubble, BubbleContent, BubbleReactions, BubbleGroup } from "../../../../packages/core/src/components/ai/Bubble";
import { Icon } from "../../../../packages/icons/src/icons";

const variants = ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const;

const bubbleProps: PropRow[] = [
  ["variant", "BubbleVariant", '"default"', 'Surface style of its BubbleContent: "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive". Ghost is unframed and drops the 80% max-width.'],
  ["align", '"start" | "end"', '"start"', "Side of the container the bubble sits on. It sets align-self, so the parent must be a flex column (BubbleGroup is one)."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the <div>."],
];

const contentProps: PropRow[] = [
  ["href", "string", "-", "Renders an anchor instead of a div, making the bubble a link."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the <div> (or the <a>)."],
];

const reactionsProps: PropRow[] = [
  ["side", '"top" | "bottom"', '"bottom"', "Edge of the bubble the reactions overlap; the bubble gets a margin on that side to make room."],
  ["align", '"start" | "end"', '"end"', "End of that edge the reactions sit at; mirrored in RTL."],
  ["aria-label", "string", "-", "Accessible name of the reactions group."],
  ["role", "string", '"group"', "Replaces the group role."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the <div>."],
];

const groupProps: PropRow[] = [
  ["aria-label", "string", "-", "Accessible name, e.g. the sender."],
  ["role", "string", '"group"', "Replaces the group role."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the <div>."],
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
        <Code code={`import { Bubble, BubbleContent } from "@neaguio/design-system";

<Bubble align="end">
  <BubbleContent>Summarise this document.</BubbleContent>
</Bubble>`} />
      </Section>

      <Section title="Variants" description="Seven surfaces, from solid to unframed.">
        <Example align="stretch" layout="column" code={`<Bubble variant="default"><BubbleContent>default bubble</BubbleContent></Bubble>
<Bubble variant="secondary"><BubbleContent>secondary bubble</BubbleContent></Bubble>
<Bubble variant="muted"><BubbleContent>muted bubble</BubbleContent></Bubble>
<Bubble variant="tinted"><BubbleContent>tinted bubble</BubbleContent></Bubble>
<Bubble variant="outline"><BubbleContent>outline bubble</BubbleContent></Bubble>
<Bubble variant="ghost"><BubbleContent>ghost bubble</BubbleContent></Bubble>
<Bubble variant="destructive"><BubbleContent>destructive bubble</BubbleContent></Bubble>`}>
          <For each={variants}>{(v) => (
            <Bubble variant={v}><BubbleContent>{v} bubble</BubbleContent></Bubble>
          )}</For>
        </Example>
      </Section>

      <Section title="Alignment" description={<>Use <code>align="end"</code> for the current user. It sets <code>align-self</code>, so the bubbles' parent must be a flex column, like <code>BubbleGroup</code> or this example.</>}>
        <Example align="stretch" layout="column" code={`<Bubble variant="secondary"><BubbleContent>How can I help today?</BubbleContent></Bubble>
<Bubble align="end"><BubbleContent>Summarise this document.</BubbleContent></Bubble>`}>
          <Bubble variant="secondary"><BubbleContent>How can I help today?</BubbleContent></Bubble>
          <Bubble align="end"><BubbleContent>Summarise this document.</BubbleContent></Bubble>
        </Example>
      </Section>

      <Section title="Reactions" description="BubbleReactions, placed directly inside the Bubble, overlaps an edge of it.">
        <Example align="stretch" layout="column" code={`<Bubble variant="secondary">
  <BubbleContent>Shipped the fix.</BubbleContent>
  <BubbleReactions aria-label="Reactions"><Icon name="thumbs-up" size="xs" label="Thumbs up" /><Icon name="heart" size="xs" label="Heart" /></BubbleReactions>
</Bubble>`}>
          <Bubble variant="secondary">
            <BubbleContent>Shipped the fix.</BubbleContent>
            <BubbleReactions aria-label="Reactions"><Icon name="thumbs-up" size="xs" label="Thumbs up" /><Icon name="heart" size="xs" label="Heart" /></BubbleReactions>
          </Bubble>
        </Example>
        <Example align="stretch" layout="column" code={`<Bubble variant="secondary">
  <BubbleContent>Shipped the fix.</BubbleContent>
  <BubbleReactions side="top" aria-label="Reactions"><Icon name="thumbs-up" size="xs" label="Thumbs up" /><Icon name="heart" size="xs" label="Heart" /></BubbleReactions>
</Bubble>`}>
          <Bubble variant="secondary">
            <BubbleContent>Shipped the fix.</BubbleContent>
            <BubbleReactions side="top" aria-label="Reactions"><Icon name="thumbs-up" size="xs" label="Thumbs up" /><Icon name="heart" size="xs" label="Heart" /></BubbleReactions>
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
          <li>Every variant's text meets WCAG AA (4.5:1) in both themes: the default fill is <code>--ds-primary-strong</code> (white on indigo-600, 6.29:1), not <code>--ds-primary</code> (4.47:1), and light-theme destructive text uses a darker <code>--ds-danger-text</code> (5.83:1 on its soft fill).</li>
          <li>Link bubbles render a real anchor, focusable with a visible focus ring.</li>
          <li>BubbleGroup and BubbleReactions use <code>role="group"</code> unless you pass another <code>role</code>; give them an <code>aria-label</code>.</li>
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
