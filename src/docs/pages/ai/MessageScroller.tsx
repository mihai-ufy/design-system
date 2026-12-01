import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { MessageScroller } from "../../../components/ai/MessageScroller";
import { Button } from "../../../components/Button";
import "./MessageScroller.css";

const props = [
  ["autoScroll", "boolean", "true", "Follow new content while the reader is at the bottom. Scrolling away releases follow mode; the button re-engages it."],
  ["defaultScrollPosition", '"start" | "end"', '"end"', "Where the transcript opens."],
  ["threshold", "number", "24", "Pixels from the bottom still counted as at the end."],
  ["label", "string", '"Messages"', "Accessible name of the log region."],
  ["buttonLabel", "string", '"Scroll to latest message"', "Accessible name of the jump button."],
  ["busy", "boolean", "false", "Sets aria-busy while a reply streams so announcements wait for the finished row."],
  ["onAtEndChange", "(atEnd: boolean) => void", "-", "Called when the reader leaves or returns to the bottom."],
  ["class / children", "string / JSX.Element", "-", "class applies to the frame. Children are the transcript rows."],
];

const seed = Array.from({ length: 12 }, (_, i) => ({ id: i, user: i % 2 === 0, text: i % 2 === 0 ? `Question ${i / 2 + 1}` : `Answer ${(i + 1) / 2}: here is a reply with some detail.` }));

function Live() {
  const [msgs, setMsgs] = createSignal(seed);
  const add = () => setMsgs((m) => [...m, { id: m.length, user: m.length % 2 === 0, text: `Message ${m.length + 1}` }]);
  return (
    <>
      <div class="msc__row"><Button size="sm" onClick={add}>Add message</Button></div>
      <div class="msc__frame">
        <MessageScroller label="Example conversation">
          <For each={msgs()}>{(m) => <div class={`msc__msg${m.user ? " msc__msg--user" : ""}`}>{m.text}</div>}</For>
        </MessageScroller>
      </div>
    </>
  );
}

export default function MessageScrollerPage() {
  return (
    <PageShell title="Message Scroller" section="AI Elements">
      <div class="msc">
        <p>Message Scroller is the scroll container for a chat transcript. It stays pinned to the newest message while the reader is at the bottom, and shows a button to jump back when they scroll up. It fills its parent, so place it in a container with a fixed height.</p>

        <h2>Live example</h2>
        <p>Add messages while at the bottom: the view follows. Scroll up and add more: the view stays put and the button appears.</p>
        <Live />

        <h2>Opens at the start</h2>
        <div class="msc__frame">
          <MessageScroller defaultScrollPosition="start" autoScroll={false} label="Start-anchored log">
            <For each={seed}>{(m) => <div class={`msc__msg${m.user ? " msc__msg--user" : ""}`}>{m.text}</div>}</For>
          </MessageScroller>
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
        <ul class="msc__ul">
          <li>Do give it a parent with a definite height; it fills it.</li>
          <li>Do set <code>busy</code> while a reply streams.</li>
          <li>Don't nest it inside another scrolling container.</li>
          <li>Don't hide the jump button; it is the only way back for pointer users after scrolling away.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul class="msc__ul">
          <li>The viewport is a focusable <code>role="log"</code> with <code>aria-live="polite"</code> and <code>aria-relevant="additions"</code>, so new rows are announced and it can be scrolled with arrow, Page Up/Down, Home and End.</li>
          <li>The jump button is a native button; when there is nothing to scroll to it is <code>inert</code> and out of the tab order.</li>
          <li>Button fade and movement are disabled under reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
