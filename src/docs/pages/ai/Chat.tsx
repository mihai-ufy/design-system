import { createSignal, For, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import { Chat, ChatMessage, ChatInput } from "../../../components/ai/Chat";
import "./Chat.css";

interface Msg { id: number; role: "user" | "assistant" | "system"; text: string; streaming?: boolean }

const REPLY = "Sure. The thread follows new tokens while you are at the bottom. Scroll up while I am typing and it will hold your position, then use Jump to latest to catch up. Here is some extra text so this reply is long enough to overflow the viewport and demonstrate the behaviour clearly.";

const props = [
  ["Chat.label", "string", '"Conversation"', "Accessible name of the log region."],
  ["Chat.height", "string", '"28rem"', "Height of the scroll viewport."],
  ["Chat.threshold", "number", "32", "Pixels from the bottom still treated as 'at bottom'."],
  ["Chat.footer", "JSX.Element", "-", "Pinned area below the thread, usually a ChatInput."],
  ["ChatMessage.role", '"user" | "assistant" | "system"', "-", "Controls alignment and styling."],
  ["ChatMessage.name", "string", "role based", "Name used for the avatar and label."],
  ["ChatMessage.streaming", "boolean", "false", "Shows a caret and sets aria-busy; with no children shows typing dots."],
  ["ChatMessage.meta", "JSX.Element", "-", "Small line under the bubble."],
  ["ChatInput.onSend", "(text: string) => void", "-", "Called on Enter or Send."],
  ["ChatInput.busy / onStop", "boolean / () => void", "-", "Swaps Send for a Stop button."],
];

export default function ChatPage() {
  let id = 3;
  const [msgs, setMsgs] = createSignal<Msg[]>([
    { id: 1, role: "system", text: "Today" },
    { id: 2, role: "user", text: "Can you explain how the chat thread handles scrolling?" },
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
    <PageShell title="Chat" section="AI Elements">
      <div class="chatdoc">
        <p>Chat is a conversation thread that keeps its scroll position while replies stream in. It follows new content while you are at the bottom, and leaves you alone once you scroll up.</p>
        <h2>Examples</h2>
        <div class="chatdoc__demo">
          <Chat
            height="22rem"
            label="Support conversation"
            footer={<ChatInput busy={busy()} onSend={send} onStop={stop} />}
          >
            <For each={msgs()} keyed={(m) => m.id}>{(m) => (
              <ChatMessage role={m().role} streaming={m().streaming}>{m().text}</ChatMessage>
            )}</For>
          </Chat>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do render one <code>ChatMessage</code> per message and update its children as tokens arrive.</li>
          <li>Do put the composer in the <code>footer</code> so it stays visible.</li>
          <li>Don't force scrolling yourself; the thread manages it.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The thread is a focusable <code>role="log"</code> with a polite live region, so new messages are announced.</li>
          <li>Streaming messages set <code>aria-busy</code>; the typing indicator has an accessible name.</li>
          <li>Enter sends, Shift+Enter adds a newline; the viewport scrolls with arrow keys and Page Up/Down.</li>
          <li>The caret animation is disabled under reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
