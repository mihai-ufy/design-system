import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { PromptInput, type PromptInputMessage, type PromptInputStatus } from "../../../components/ai/PromptInput";
import { Bubble, BubbleContent } from "../../../components/ai/Bubble";
import { Button } from "../../../components/Button";
import { Text } from "../../../components/Text";
import "./PromptInput.css";

const props: PropRow[] = [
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
    <PageShell
      title="Prompt Input"
      section="AI Elements"
      description="The message composer for chat: an auto-growing textarea with file attachments and a send button that becomes a stop button while a response streams."
    >
      <Example
        layout="column"
        align="stretch"
        class="pip__demo"
        code={`<PromptInput
  status={status()}
  onSubmit={send}
  onStop={stop}
  placeholder="Ask anything about your project..."
  tools={<Button variant="ghost" size="sm">Clear chat</Button>}
/>`}
      >
        <For each={log()}>{(m) => (
          <Bubble align="end" variant="outline">
            <BubbleContent>
              {m.text || "(attachments only)"}
              <Show when={m.attachments.length}><Text as="div" size="xs" color="muted">{m.attachments.map((a) => a.name).join(", ")}</Text></Show>
            </BubbleContent>
          </Bubble>
        )}</For>
        <Show when={status() === "streaming"}><Text size="sm" color="muted">Assistant is typing...</Text></Show>
        <PromptInput
          status={status()}
          onSubmit={send}
          onStop={stop}
          placeholder="Ask anything about your project..."
          tools={<Button variant="ghost" size="sm" onClick={() => setLog([])}>Clear chat</Button>}
        />
      </Example>

      <Section title="Usage">
        <Code code={`import { PromptInput } from "@mihai-ufy/design-system";

<PromptInput status={status()} onSubmit={(m) => send(m.text, m.attachments)} onStop={abort} />`} />
      </Section>

      <Section title="Sending" description="Enter sends and Shift+Enter inserts a newline. Attach a file with the picker, drag and drop, or paste.">
        <Code code={`const [status, setStatus] = createSignal<PromptInputStatus>("ready");

<PromptInput
  status={status()}
  onSubmit={(msg) => { setStatus("submitted"); upload(msg.attachments.map((a) => a.file)); }}
  onStop={() => setStatus("ready")}
/>`} />
      </Section>

      <Section title="Disabled" description="Use it when the user cannot chat yet, for example before signing in.">
        <Example layout="column" align="stretch" class="pip__demo" code={`<PromptInput disabled placeholder="Sign in to chat" />`}>
          <PromptInput disabled placeholder="Sign in to chat" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            <>Drive <code>status</code> from your chat state so the button reflects the request.</>,
            <>Pass model pickers or toggles through <code>tools</code>.</>,
          ]}
          dont={[
            <>Rely on the component to upload files; handle <code>attachments[].file</code> in <code>onSubmit</code>.</>,
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The form is labelled and the textarea has an accessible name.</li>
          <li>Icon buttons have labels; the send button becomes "Stop generating" while busy.</li>
          <li>Status changes are announced through a polite live region.</li>
          <li>Backspace on an empty field removes the last attachment; each attachment has a remove button.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
