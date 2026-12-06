import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "../../../components/ai/Message";
import { Icon } from "../../../icons";
import { createCopy } from "../../../components/createCopy";

const versions = [
  "A signal is a reactive value: reading it inside an effect subscribes that effect, and writing it re-runs only the subscribers.",
  "Think of a signal as a cell in a spreadsheet. Anything that reads it is a formula that recalculates when the cell changes.",
  "Signals hold state and track who reads them, so updates are fine-grained and skip diffing entirely.",
];

const messageProps: PropRow[] = [
  ["from", '"user" | "assistant"', "required", "Author; user turns align to the end, their MessageContent in a bubble."],
  ["name", "string", '"You" / "Assistant"', "Author name for the avatar and the article's aria-label (\"<name> message\")."],
  ["avatar", "string", "-", "Avatar image URL, shown with showAvatar; the initials until it loads."],
  ["showAvatar", "boolean", "false", "Render a small avatar beside the turn."],
  ["children", "JSX.Element", "-", "Message content."],
  ["class", "string", "-", "Added to the article's classes. Message takes no other attributes."],
];

const contentProps: PropRow[] = [
  ["children", "JSX.Element", "-", "The text of the turn."],
  ["class", "string", "-", "Added to the content div's classes."],
];

const actionsProps: PropRow[] = [
  ["children", "JSX.Element", "-", "MessageAction buttons, and a MessageBranch."],
  ["label", "string", '"Message actions"', "Accessible name of the toolbar."],
];

const actionProps: PropRow[] = [
  ["label", "string", "required", "Accessible name and tooltip."],
  ["children", "JSX.Element", "required", "Icon or content."],
  ["pressed", "boolean", "-", "Toggle state; sets aria-pressed (none when undefined)."],
  ["disabled", "boolean", "false", "Disables the button (out of the Tab order)."],
  ["onClick", "() => void", "-", "Called on click, Enter or Space, with no arguments."],
];

const branchProps: PropRow[] = [
  ["count", "number", "required", "Number of response versions; renders nothing when 1 or fewer."],
  ["index", "number", "-", "Controlled version (0-based), clamped into range; a press then only calls onIndexChange."],
  ["defaultIndex", "number", "0", "Initial version when uncontrolled."],
  ["onIndexChange", "(index: number) => void", "-", "Called with the new index on a press or arrow key, also when controlled; not at the first or last version."],
];

export default function MessagePage() {
  const [idx, setIdx] = createSignal(0);
  const [liked, setLiked] = createSignal(false);
  const [copied, copyText] = createCopy();
  const copy = () => copyText(versions[idx()]);
  return (
    <PageShell title="Message" section="AI Elements" description="A single conversation turn: a user bubble or an assistant reply, with hover actions and a pager for alternative responses.">
      <Example align="stretch" layout="column" padding="sm" minHeight={0} code={`import { createSignal } from "solid-js";
import { createCopy, Icon, Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "@neaguio/design-system";

const versions = ["A signal is a reactive value: …", "Think of a signal as a cell in a spreadsheet. …", "Signals hold state …"];
const [idx, setIdx] = createSignal(0);
const [liked, setLiked] = createSignal(false);
const [copied, copy] = createCopy();

<Message from="user" name="Mihai" showAvatar>
  <MessageContent>Can you explain what a signal is in Solid?</MessageContent>
</Message>
<Message from="assistant" name="Assistant" showAvatar>
  <MessageContent>{versions[idx()]}</MessageContent>
  <MessageActions>
    <MessageBranch count={versions.length} index={idx()} onIndexChange={setIdx} />
    <MessageAction label={copied() ? "Copied" : "Copy"} onClick={() => copy(versions[idx()])}><Icon name="copy" size="xs" /></MessageAction>
    <MessageAction label="Helpful" pressed={liked()} onClick={() => setLiked(!liked())}><Icon name="thumbs-up" size="xs" /></MessageAction>
    <MessageAction label="Regenerate" onClick={() => setIdx((idx() + 1) % versions.length)}><Icon name="refresh-cw" size="xs" /></MessageAction>
  </MessageActions>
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
  Icon,
} from "@neaguio/design-system";

<Message from="assistant">
  <MessageContent>Hello!</MessageContent>
  <MessageActions>
    <MessageAction label="Copy" onClick={() => navigator.clipboard.writeText("Hello!")}>
      <Icon name="copy" size="xs" />
    </MessageAction>
  </MessageActions>
</Message>`} />
      </Section>

      <Section title="Actions and versions" description={<>Actions fade in when the turn is hovered or focused; <code>MessageBranch</code> pages through alternative responses.</>}>
        <Example align="stretch" layout="column" padding="sm" minHeight={0} code={`<Message from="assistant">
  <MessageContent>Signals hold state and track who reads them.</MessageContent>
  <MessageActions>
    <MessageBranch count={3} defaultIndex={2} />
    <MessageAction label="Copy" onClick={() => navigator.clipboard?.writeText("Signals hold state and track who reads them.")}><Icon name="copy" size="xs" /></MessageAction>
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
          <li>Each turn is an <code>article</code> named "<em>name</em> message" ("You message" or "Assistant message" without a <code>name</code>).</li>
          <li>Actions are a <code>toolbar</code> of buttons named by their label, which is also their tooltip; each is its own Tab stop. They show when the turn is hovered or holds focus, and always on touch screens.</li>
          <li>The pager is a group named "Response versions". Left/Right arrow keys page too (mirrored right to left), and the current version is announced politely. At the first and last version, Previous or Next stays focusable but <code>aria-disabled</code>, and a press does nothing.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Message"><PropsTable rows={messageProps} /></SubSection>
        <SubSection title="MessageContent"><PropsTable rows={contentProps} /></SubSection>
        <SubSection title="MessageActions"><PropsTable rows={actionsProps} /></SubSection>
        <SubSection title="MessageAction"><PropsTable rows={actionProps} /></SubSection>
        <SubSection title="MessageBranch"><PropsTable rows={branchProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
