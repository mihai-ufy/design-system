import { createSignal, For, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Chat, ChatMessage, ChatInput } from "../../../components/ai/Chat";

interface Msg { id: number; role: "user" | "assistant" | "system"; text: string; streaming?: boolean }

const REPLY = "Sure. The thread follows new tokens while you are at the bottom. Scroll up while I am typing and it will hold your position, then use Jump to latest to catch up. Here is some extra text so this reply is long enough to overflow the viewport and demonstrate the behaviour clearly.";

const chatProps: PropRow[] = [
  ["label", "string", '"Conversation"', "Accessible name of the log region."],
  ["height", "string", '"28rem"', "Height of the scroll viewport."],
  ["threshold", "number", "32", "Pixels from the bottom still treated as 'at bottom'."],
  ["footer", "JSX.Element", "-", "Pinned area below the thread, usually a ChatInput."],
  ["children", "JSX.Element", "-", "The thread: ChatMessage elements."],
  ["class", "string", "-", "Extra class names on the root <section>. Chat takes no other HTML attributes."],
];

const messageProps: PropRow[] = [
  ["role", '"user" | "assistant" | "system"', "-", "Required. Controls alignment and styling. System messages render as a centred note, without avatar, label, meta or streaming state."],
  ["name", "string", '"You" / "Assistant"', 'Name used for the avatar and the label ("<name> message"). "You" for user messages, else "Assistant".'],
  ["streaming", "boolean", "false", "Shows a blinking caret after the content and sets aria-busy."],
  ["meta", "JSX.Element", "-", "Small line under the bubble, e.g. a timestamp."],
  ["children", "JSX.Element", "-", 'Message content. Without any, the bubble shows typing dots named "Assistant is typing", streaming or not.'],
];

const inputProps: PropRow[] = [
  ["onSend", "(text: string) => void", "-", "Required. Called on Enter or Send with the trimmed text, then the field clears. Blank text is never sent."],
  ["busy", "boolean", "false", "Swaps Send for a Stop button; Enter does not send meanwhile."],
  ["onStop", "() => void", "-", "Called by the Stop button."],
  ["placeholder", "string", '"Send a message..."', "Placeholder of the field."],
  ["label", "string", '"Message"', "Accessible name of the field."],
];

export default function ChatPage() {
  let id = 4;
  const [msgs, setMsgs] = createSignal<Msg[]>([
    { id: 1, role: "system", text: "Today" },
    { id: 2, role: "user", text: "Can you explain how the chat thread handles scrolling?" },
    { id: 3, role: "assistant", text: "It sticks to the bottom while new content arrives. Send a message below to see a reply stream in." },
  ]);
  const [busy, setBusy] = createSignal(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  onCleanup(() => clearInterval(timer));

  const patch = (mid: number, f: (m: Msg) => Msg) => setMsgs((l) => l.map((m) => (m.id === mid ? f(m) : m)));
  const stop = () => {
    clearInterval(timer);
    setMsgs((l) => l.map((m) => (m.streaming ? { ...m, streaming: false } : m)));
    setBusy(false);
  };
  const send = (text: string) => {
    const mid = id++;
    setMsgs((l) => [...l, { id: id++, role: "user", text }, { id: mid, role: "assistant", text: "", streaming: true }]);
    setBusy(true);
    const words = REPLY.split(" ");
    let i = 0;
    setTimeout(() => {
      if (!busy()) return;
      timer = setInterval(() => {
        i++;
        patch(mid, (m) => ({ ...m, text: words.slice(0, i).join(" ") }));
        if (i >= words.length) stop();
      }, 70);
    }, 600);
  };

  return (
    <PageShell title="Chat" section="AI Elements" description="A conversation thread that follows new content while you are at the bottom and leaves you alone once you scroll up.">
      <Example align="stretch" padding="sm" minHeight={420} code={`<Chat
  height="22rem"
  label="Support conversation"
  footer={<ChatInput busy={busy()} onSend={send} onStop={stop} />}
>
  <For each={msgs()} keyed={(m) => m.id}>{(m) => (
    <ChatMessage role={m().role} streaming={m().streaming}>{m().text}</ChatMessage>
  )}</For>
</Chat>`}>
        <Chat
          height="22rem"
          label="Support conversation"
          footer={<ChatInput busy={busy()} onSend={send} onStop={stop} />}
        >
          <For each={msgs()} keyed={(m) => m.id}>{(m) => (
            <ChatMessage role={m().role} streaming={m().streaming}>{m().text}</ChatMessage>
          )}</For>
        </Chat>
      </Example>

      <Section title="Usage">
        <Code code={`import { Chat, ChatMessage, ChatInput } from "@neaguio/design-system";

<Chat footer={<ChatInput onSend={(text) => send(text)} />}>
  <ChatMessage role="user">Hello</ChatMessage>
  <ChatMessage role="assistant">Hi, how can I help?</ChatMessage>
</Chat>`} />
      </Section>

      <Section title="Messages" description={<>Use <code>meta</code> for timestamps; a message with no content yet (here a streaming one) shows typing dots.</>}>
        <Example align="stretch" padding="sm" code={`<Chat height="16rem" label="Deploy conversation">
  <ChatMessage role="system">Yesterday</ChatMessage>
  <ChatMessage role="user" meta="10:42">Is the deploy done?</ChatMessage>
  <ChatMessage role="assistant" name="Ops bot" meta="10:43">Yes, all checks passed.</ChatMessage>
  <ChatMessage role="assistant" name="Ops bot" streaming />
</Chat>`}>
          <Chat height="16rem" label="Deploy conversation">
            <ChatMessage role="system">Yesterday</ChatMessage>
            <ChatMessage role="user" meta="10:42">Is the deploy done?</ChatMessage>
            <ChatMessage role="assistant" name="Ops bot" meta="10:43">Yes, all checks passed.</ChatMessage>
            <ChatMessage role="assistant" name="Ops bot" streaming />
          </Chat>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Render one <code>ChatMessage</code> per message and update its children as tokens arrive.</>, <>Put the composer in the <code>footer</code> so it stays visible.</>]}
          dont={["Force scrolling yourself; the thread manages it."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The thread is a focusable <code>role="log"</code> with a polite live region, so new messages are announced.</li>
          <li>Streaming messages set <code>aria-busy</code>; the typing indicator has an accessible name.</li>
          <li>Enter sends, Shift+Enter adds a newline; the viewport scrolls with arrow keys and Page Up/Down.</li>
          <li>The caret animation is disabled under reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Chat"><PropsTable rows={chatProps} /></SubSection>
        <SubSection title="ChatMessage"><PropsTable rows={messageProps} /></SubSection>
        <SubSection title="ChatInput"><PropsTable rows={inputProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
