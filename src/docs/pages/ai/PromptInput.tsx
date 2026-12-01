import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { PromptInput, type PromptInputMessage, type PromptInputStatus } from "../../../components/ai/PromptInput";
import { Button } from "../../../components/Button";
import "./PromptInput.css";

const props = [
  ["onSubmit", "(msg: { text, attachments }) => void", "-", "Called on send (Enter or button). The field and attachments are cleared afterwards."],
  ["onStop", "() => void", "-", "Called when the button is pressed while status is streaming or submitted."],
  ["status", '"ready" | "submitted" | "streaming" | "error"', '"ready"', "Controls the submit button: spinner while submitted, stop icon while streaming."],
  ["placeholder", "string", '"Send a message..."', "Textarea placeholder."],
  ["maxFiles", "number", "5", "Maximum number of attachments."],
  ["accept", "string", "-", "Accepted file types for the picker."],
  ["tools", "JSX.Element", "-", "Extra footer controls (model picker, toggles) next to the attach button."],
  ["disabled", "boolean", "false", "Disables the whole field."],
];

export default function PromptInputPage() {
  const [log, setLog] = createSignal<PromptInputMessage[]>([]);
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  let timers: number[] = [];

  const send = (m: PromptInputMessage) => {
    setLog((l) => [...l, m]);
    setStatus("submitted");
    timers.push(window.setTimeout(() => setStatus("streaming"), 800));
    timers.push(window.setTimeout(() => setStatus("ready"), 3200));
  };
  const stop = () => { timers.forEach(clearTimeout); timers = []; setStatus("ready"); };

  return (
    <PageShell title="Prompt Input" section="AI Elements">
      <div class="pip">
        <p>Prompt Input is the message composer for chat interfaces: an auto-growing textarea with file attachments (picker, drag and drop, paste) and a send button that turns into a stop button while a response streams.</p>
        <h2>Example</h2>
        <p>Enter sends, Shift+Enter inserts a newline. Try attaching a file or dropping one on the field.</p>
        <div class="pip__demo">
          <For each={log()}>{(m) => (
            <>
              <div class="pip__msg">{m.text || "(attachments only)"}
                <Show when={m.attachments.length}><small>{m.attachments.map((a) => a.name).join(", ")}</small></Show>
              </div>
            </>
          )}</For>
          <Show when={status() === "streaming"}><div class="pip__reply">Assistant is typing...</div></Show>
          <PromptInput
            status={status()}
            onSubmit={send}
            onStop={stop}
            placeholder="Ask anything about your project..."
            tools={<Button variant="ghost" size="sm" onClick={() => setLog([])}>Clear chat</Button>}
          />
        </div>

        <h2>Disabled</h2>
        <PromptInput disabled placeholder="Sign in to chat" />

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
        <ul class="pip__list">
          <li>Do drive <code>status</code> from your chat state so the button reflects the request.</li>
          <li>Do pass model pickers or toggles through <code>tools</code>.</li>
          <li>Don't rely on the component to upload files; handle <code>attachments[].file</code> in <code>onSubmit</code>.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul class="pip__list">
          <li>The form is labelled and the textarea has an accessible name.</li>
          <li>Icon buttons have labels; the send button becomes "Stop generating" while busy.</li>
          <li>Status changes are announced through a polite live region.</li>
          <li>Backspace on an empty field removes the last attachment; each attachment has a remove button.</li>
        </ul>
      </div>
    </PageShell>
  );
}
