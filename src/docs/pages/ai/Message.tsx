import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "../../../../packages/core/src/components/ai/Message";
import { Icon } from "../../../../packages/icons/src/icons";
import { createCopy } from "../../../../packages/core/src/components/createCopy";

const versions = [
  "A signal is a reactive value: reading it inside an effect subscribes that effect, and writing it re-runs only the subscribers.",
  "Think of a signal as a cell in a spreadsheet. Anything that reads it is a formula that recalculates when the cell changes.",
  "Signals hold state and track who reads them, so updates are fine-grained and skip diffing entirely.",
];

const messageProps: PropRow[] = [
  ["from", '"user" | "assistant"', "-", "Author; user turns align to the end in a bubble. An unknown value reads as \"assistant\"."],
  ["name", "string", "-", "Author name for the avatar and the article's aria-label. A blank one reads as \"You\" or \"Assistant\"."],
  ["avatar", "string", "-", "Avatar image URL."],
  ["showAvatar", "boolean", "false", "Render an avatar beside the turn. Only boolean `true` counts."],
  ["children", "JSX.Element", "-", "Message content."],
  ["class", "string", "-", "Extra class names."],
];

const actionsProps: PropRow[] = [
  ["label", "string", '"Message actions"', "Accessible name of the toolbar."],
];

const actionProps: PropRow[] = [
  ["label", "string", "-", "Accessible name and tooltip. A blank one draws nothing."],
  ["children", "JSX.Element", "required", "Icon or content."],
  ["pressed", "boolean", "-", "Toggle state; sets aria-pressed."],
  ["disabled", "boolean", "false", "Disables the button."],
  ["onClick", "() => void", "-", "Click handler."],
];

const branchProps: PropRow[] = [
  ["count", "number", "-", "Number of response versions; hidden when fewer than 2. A non-finite or fractional value reads as a whole count."],
  ["index", "number", "-", "Controlled version (0-based), clamped to the drawn versions."],
  ["defaultIndex", "number", "0", "Initial version when uncontrolled, clamped to the drawn versions."],
  ["onIndexChange", "(index: number) => void", "-", "Called when the version changes."],
];

export default function MessagePage() {
  const [idx, setIdx] = createSignal(0);
  const [liked, setLiked] = createSignal(false);
  const [copied, copyText] = createCopy();
  const copy = () => copyText(versions[idx()]);
  return (
    <PageShell title="Message" section="AI Elements" description="A single conversation turn: a user bubble or an assistant reply, with hover actions and a pager for alternative responses.">
      <Example align="stretch" layout="column" padding="sm" minHeight={0} code={`<Message from="user" name="Mihai" showAvatar>
  <MessageContent>Can you explain what a signal is in Solid?</MessageContent>
</Message>
<Message from="assistant" name="Assistant" showAvatar>
  <MessageContent>{versions[idx()]}</MessageContent>
  <MessageActions>
    <MessageBranch count={versions.length} index={idx()} onIndexChange={setIdx} />
    <MessageAction label="Copy" onClick={copy}><Icon name="copy" size="xs" /></MessageAction>
    <MessageAction label="Helpful" pressed={liked()} onClick={() => setLiked(!liked())}><Icon name="thumbs-up" size="xs" /></MessageAction>
    <MessageAction label="Regenerate" onClick={() => setIdx((idx() + 1) % versions.length)}><Icon name="refresh-cw" size="xs" /></MessageAction>
  </MessageActions>
</Message>
</Message>`}>
        <Message from="user" name="Mihai" showAvatar>
          <MessageContent>Can you explain what a signal is in Solid?</MessageContent>
        </Message>
        <Message from="assistant" name="Assistant" showAvatar>
          <MessageContent>{versions[idx()]}</MessageContent>
          <MessageActions>
            <MessageBranch count={versions.length} index={idx()} onIndexChange={setIdx} />
            <MessageAction label={copied() ? "Copied" : "Copy"} onClick={copy}><Icon name="copy" size="xs" /></MessageAction>
            <MessageAction label="Helpful" pressed={liked()} onClick={() => setLiked(!liked())}><Icon name="thumbs-up" size="xs" /></MessageAction>
            <MessageAction label="Regenerate" onClick={() => setIdx((idx() + 1) % versions.length)}><Icon name="refresh-cw" size="xs" /></MessageAction>
          </MessageActions>
        </Message>
      </Example>

      <Section title="Usage">
        <Code code={`import {
  Message,
  MessageContent,
  MessageActions,
  MessageAction,
} from "@neaguio/design-system";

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
    <MessageAction label="Copy" onClick={copy}><Icon name="copy" size="xs" /></MessageAction>
  </MessageActions>
</Message>`}>
          <Message from="assistant">
            <MessageContent>Signals hold state and track who reads them.</MessageContent>
            <MessageActions>
              <MessageBranch count={3} defaultIndex={2} />
              <MessageAction label="Copy" onClick={() => navigator.clipboard?.writeText("Signals hold state and track who reads them.")}><Icon name="copy" size="xs" /></MessageAction>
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
          <li>The pager supports Left/Right arrow keys and Home/End, and announces the current version politely.</li>
        </ul>
      </Section>

      <Section title="Narrow hosts">
        <Example align="stretch" layout="column" padding="sm" minHeight={0} code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Message from="assistant" name="Assistant" showAvatar>
  <MessageContent>An unbreakablewordlongerthanthehost</MessageContent>
  <MessageActions>
    <MessageBranch count={3} />
    <MessageAction label="Copy"><Icon name="copy" size="xs" /></MessageAction>
    <MessageAction label="Helpful"><Icon name="thumbs-up" size="xs" /></MessageAction>
  </MessageActions>
</Message>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
          <Message from="assistant" name="Assistant" showAvatar>
            <MessageContent>An unbreakablewordlongerthanthehost</MessageContent>
            <MessageActions>
              <MessageBranch count={3} />
              <MessageAction label="Copy"><Icon name="copy" size="xs" /></MessageAction>
              <MessageAction label="Helpful"><Icon name="thumbs-up" size="xs" /></MessageAction>
            </MessageActions>
          </Message>
          </div>
        </Example>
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
