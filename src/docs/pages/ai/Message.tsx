import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "../../../components/ai/Message";

const versions = [
  "A signal is a reactive value: reading it inside an effect subscribes that effect, and writing it re-runs only the subscribers.",
  "Think of a signal as a cell in a spreadsheet. Anything that reads it is a formula that recalculates when the cell changes.",
  "Signals hold state and track who reads them, so updates are fine-grained and skip diffing entirely.",
];

const messageProps: PropRow[] = [
  ["from", '"user" | "assistant"', "-", "Author; user turns align to the end in a bubble."],
  ["name", "string", "-", "Author name for the avatar and the article's aria-label."],
  ["avatar", "string", "-", "Avatar image URL."],
  ["showAvatar", "boolean", "false", "Render an avatar beside the turn."],
  ["class", "string", "-", "Extra class names."],
];

const actionsProps: PropRow[] = [
  ["label", "string", '"Message actions"', "Accessible name of the toolbar."],
];

const actionProps: PropRow[] = [
  ["label", "string", "-", "Accessible name and tooltip."],
  ["pressed", "boolean", "-", "Toggle state; sets aria-pressed."],
  ["disabled", "boolean", "false", "Disables the button."],
  ["onClick", "() => void", "-", "Click handler."],
];

const branchProps: PropRow[] = [
  ["count", "number", "-", "Number of response versions; hidden when 1."],
  ["index", "number", "-", "Controlled version (0-based)."],
  ["defaultIndex", "number", "0", "Initial version when uncontrolled."],
  ["onIndexChange", "(index: number) => void", "-", "Called when the version changes."],
];

const icon = (d: string) => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function MessagePage() {
  const [idx, setIdx] = createSignal(0);
  const [liked, setLiked] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const copy = () => {
    navigator.clipboard?.writeText(versions[idx()]);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <PageShell title="Message" section="AI Elements" description="A single conversation turn: a user bubble or an assistant reply, with hover actions and a pager for alternative responses.">
      <Example align="stretch" layout="column" padding="sm" minHeight={0} code={`<Message from="user" name="Mihai" showAvatar>
  <MessageContent>Can you explain what a signal is in Solid?</MessageContent>
</Message>
<Message from="assistant" name="Assistant" showAvatar>
  <MessageContent>{versions[idx()]}</MessageContent>
  <MessageActions>
    <MessageBranch count={versions.length} index={idx()} onIndexChange={setIdx} />
    <MessageAction label="Copy" onClick={copy}><CopyIcon /></MessageAction>
    <MessageAction label="Helpful" pressed={liked()} onClick={() => setLiked(!liked())}><ThumbIcon /></MessageAction>
    <MessageAction label="Regenerate" onClick={next}><RefreshIcon /></MessageAction>
  </MessageActions>
</Message>`}>
        <Message from="user" name="Mihai" showAvatar>
          <MessageContent>Can you explain what a signal is in Solid?</MessageContent>
        </Message>
        <Message from="assistant" name="Assistant" showAvatar>
          <MessageContent>{versions[idx()]}</MessageContent>
          <MessageActions>
            <MessageBranch count={versions.length} index={idx()} onIndexChange={setIdx} />
            <MessageAction label={copied() ? "Copied" : "Copy"} onClick={copy}>{icon("M5 5V2.5h8.5V11H11M2.5 5h8.5v8.5H2.5z")}</MessageAction>
            <MessageAction label="Helpful" pressed={liked()} onClick={() => setLiked(!liked())}>{icon("M5 7v6.5H2.5V7zM5 7l3-5c1.5 0 2 1 1.7 2.5L9.3 6.5h3.7a1 1 0 0 1 1 1.2l-1 4.8a1 1 0 0 1-1 .8H5")}</MessageAction>
            <MessageAction label="Regenerate" onClick={() => setIdx((idx() + 1) % versions.length)}>{icon("M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2v3h-3")}</MessageAction>
          </MessageActions>
        </Message>
      </Example>

      <Section title="Usage">
        <Code code={`import {
  Message,
  MessageContent,
  MessageActions,
  MessageAction,
} from "design-system";

<Message from="assistant">
  <MessageContent>Hello!</MessageContent>
  <MessageActions>
    <MessageAction label="Copy" onClick={copy}>…</MessageAction>
  </MessageActions>
</Message>`} />
      </Section>

      <Section title="Actions and versions" description={<>Actions fade in when the turn is hovered or focused; <code>MessageBranch</code> pages through alternative responses.</>}>
        <Example align="stretch" layout="column" padding="sm" minHeight={0} code={`<Message from="assistant">
  <MessageContent>Signals hold state and track who reads them.</MessageContent>
  <MessageActions>
    <MessageBranch count={3} defaultIndex={2} />
    <MessageAction label="Copy" onClick={copy}><CopyIcon /></MessageAction>
  </MessageActions>
</Message>`}>
          <Message from="assistant">
            <MessageContent>Signals hold state and track who reads them.</MessageContent>
            <MessageActions>
              <MessageBranch count={3} defaultIndex={2} />
              <MessageAction label="Copy" onClick={() => navigator.clipboard?.writeText("Signals hold state and track who reads them.")}>{icon("M5 5V2.5h8.5V11H11M2.5 5h8.5v8.5H2.5z")}</MessageAction>
            </MessageActions>
          </Message>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Compose <code>MessageContent</code>, <code>MessageActions</code> and <code>MessageBranch</code> inside <code>Message</code>.</>, <>Use <code>MessageBranch</code> only when multiple responses exist; it hides itself for a single version.</>]}
          dont={["Put long-running controls in actions; use them for quick per-turn operations."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Each turn is an <code>article</code> labelled with the author name.</li>
          <li>Actions are a <code>toolbar</code> of labelled buttons, shown on hover and on keyboard focus.</li>
          <li>The pager supports Left/Right arrow keys and announces the current version politely.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Message"><PropsTable rows={messageProps} /></SubSection>
        <SubSection title="MessageActions"><PropsTable rows={actionsProps} /></SubSection>
        <SubSection title="MessageAction"><PropsTable rows={actionProps} /></SubSection>
        <SubSection title="MessageBranch"><PropsTable rows={branchProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
