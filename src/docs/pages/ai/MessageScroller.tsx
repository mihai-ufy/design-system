import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { MessageScroller } from "../../../../packages/core/src/components/ai/MessageScroller";
import { Bubble, BubbleContent } from "../../../../packages/core/src/components/ai/Bubble";
import { Button } from "../../../../packages/core/src/components/Button";
import "./MessageScroller.css";

const props: PropRow[] = [
  ["autoScroll", "boolean", "true", "Follow new content while the reader is at the bottom, including content that grows in place (an image finishing loading). Scrolling away releases follow mode; the button re-engages it."],
  ["defaultScrollPosition", '"start" | "end"', '"end"', "Where the transcript opens."],
  ["threshold", "number", "24", "Pixels from the bottom still counted as at the end. A negative or non-finite value reads as the default."],
  ["label", "string", '"Messages"', "Accessible name of the log region. A blank value falls through to an aria-label attribute, then to the default."],
  ["buttonLabel", "string", '"Scroll to latest message"', "Accessible name of the jump button. A blank value reads as the default."],
  ["busy", "boolean", "false", "Sets aria-busy while a reply streams so announcements wait for the finished row."],
  ["onAtEndChange", "(atEnd: boolean) => void", "-", "Called with false when the log leaves the end (scrolled up, content grew with autoScroll off, or it opened at the start of a long transcript) and with true when it is back. The viewport carries data-at-end while at the end."],
  ["class", "string", "-", "Extra class names on the frame. Other div attributes, including ref, go to the scrollable viewport; its role, tabindex and live-region attributes are fixed."],
  ["children", "JSX.Element", "-", "The transcript rows, stacked in a flex column with a 12px gap."],
];

const seed = Array.from({ length: 12 }, (_, i) => ({ user: i % 2 === 0, text: i % 2 === 0 ? `Question ${i / 2 + 1}` : `Answer ${(i + 1) / 2}: here is a reply with some detail.` }));

const Row = (m: { user: boolean; text: string }) => (
  <Bubble align={m.user ? "end" : "start"} variant={m.user ? "outline" : "secondary"}>
    <BubbleContent>{m.text}</BubbleContent>
  </Bubble>
);

function Live() {
  const [msgs, setMsgs] = createSignal(seed);
  const add = () => setMsgs((m) => [...m, { user: m.length % 2 === 0, text: `Message ${m.length + 1}` }]);
  return (
    <div class="msc__demo">
      <Button size="sm" onClick={add}>Add message</Button>
      <div class="msc__frame">
        <MessageScroller label="Example conversation">
          <For each={msgs()}>{(m) => <Row {...m} />}</For>
        </MessageScroller>
      </div>
    </div>
  );
}

export default function MessageScrollerPage() {
  return (
    <PageShell title="Message Scroller" section="AI Elements" description="The scroll container for a chat transcript: it stays pinned to the newest message and offers a jump button when the reader scrolls up.">
      <Example layout="column" align="stretch" minHeight={0} code={`const [msgs, setMsgs] = createSignal([{ user: true, text: "Question 1" }, …]);
const add = () => setMsgs((m) => [...m, { user: m.length % 2 === 0, text: \`Message \${m.length + 1}\` }]);

<Button size="sm" onClick={add}>Add message</Button>
<div style={{ height: "280px" }}>
  <MessageScroller label="Example conversation">
    <For each={msgs()}>{(m) => (
      <Bubble align={m.user ? "end" : "start"} variant={m.user ? "outline" : "secondary"}>
        <BubbleContent>{m.text}</BubbleContent>
      </Bubble>
    )}</For>
  </MessageScroller>
</div>`}>
        <Live />
      </Example>

      <Section title="Usage" description="It fills its parent, so place it in a container with a fixed height.">
        <Code code={`import { MessageScroller } from "@neaguio/design-system";

<div style={{ height: "320px" }}>
  <MessageScroller label="Conversation" busy={streaming()}>
    {rows}
  </MessageScroller>
</div>`} />
      </Section>

      <Section title="Opens at the start" description={<>Set <code>defaultScrollPosition="start"</code> and turn off <code>autoScroll</code> for transcripts you read from the top.</>}>
        <Example layout="column" align="stretch" minHeight={0} code={`<MessageScroller
  defaultScrollPosition="start"
  autoScroll={false}
  label="Start-anchored log"
>
  {rows}
</MessageScroller>`}>
          <div class="msc__frame">
            <MessageScroller defaultScrollPosition="start" autoScroll={false} label="Start-anchored log">
              <For each={seed}>{(m) => <Row {...m} />}</For>
            </MessageScroller>
          </div>
        </Example>
      </Section>


      <Section title="Long words">
        <Example layout="column" align="stretch" minHeight={0} code={`<MessageScroller label="Long words">
  <Bubble variant="secondary"><BubbleContent>Order a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6</BubbleContent></Bubble>
</MessageScroller>`}>
          <div class="msc__frame msc__frame--narrow">
            <MessageScroller label="Long words">
              <Bubble variant="secondary"><BubbleContent>Order a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6</BubbleContent></Bubble>
            </MessageScroller>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Give it a parent with a definite height; it fills it.", <>Set <code>busy</code> while a reply streams.</>]}
          dont={["Nest it inside another scrolling container.", "Hide the jump button; it is the one-press way back to the latest message and to follow mode."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The viewport is a focusable <code>role="log"</code> with <code>aria-live="polite"</code> and <code>aria-relevant="additions"</code>, so new rows are announced and it can be scrolled with arrow, Page Up/Down, Home and End.</li>
          <li>The jump button is a native button; while the log is at the end it is <code>inert</code> and out of the tab order.</li>
          <li>Pressing the jump button moves focus to the log. If the button has focus when the log reaches the end another way, focus moves to the log too instead of being lost.</li>
          <li>Under reduced motion the button shows and hides without its fade and slide.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
