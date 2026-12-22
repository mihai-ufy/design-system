import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { PromptInput, type PromptInputMessage, type PromptInputStatus } from "../../../../packages/core/src/components/ai/PromptInput";
import { Bubble, BubbleContent } from "../../../../packages/core/src/components/ai/Bubble";
import { Button } from "../../../../packages/core/src/components/Button";
import { Text } from "../../../../packages/core/src/components/Text";
import "./PromptInput.css";

const props: PropRow[] = [
  ["onSubmit", "(msg: { text, attachments }) => unknown", "-", "Called on send (Enter or button). May return a Promise: while pending the form is busy and read-only; the draft is cleared when it resolves and kept when it rejects."],
  ["onSubmitError", "(error, msg) => void", "-", "Called when a send (onSubmit or a submit(handler) handler) throws or rejects; the draft is kept. Without it the error is re-thrown, so it is never swallowed."],
  ["value", "string", "-", "Controlled text. Pair with onValueChange."],
  ["defaultValue", "string", '""', "Initial text when uncontrolled."],
  ["onValueChange", "(value: string) => void", "-", 'Called on every edit, and with "" after a successful send.'],
  ["files", "PromptInputAttachment[]", "-", "Controlled attachments ({ id, name, size, type, file? }). Also how to add files from outside the field."],
  ["defaultFiles", "PromptInputAttachment[]", "[]", "Initial attachments when uncontrolled."],
  ["onFilesChange", "(files) => void", "-", "Called when the user attaches or removes files, and with [] after a successful send."],
  ["onFilesRejected", '(files: File[], reason: "max-files") => void', "-", "Files that were picked, dropped or pasted but not attached because maxFiles was reached."],
  ["onStop", "() => void", "-", "Called when the Stop button is pressed while status is \"streaming\". While \"submitted\" the button shows a spinner and ignores presses; Enter never stops."],
  ["status", '"ready" | "submitted" | "streaming" | "error"', '"ready"', "Submitted: spinner on the button (named \"Stop generating\", ignores presses). Streaming: Stop button. Error leaves Send. While submitted or streaming Enter does not send. Announced in a polite live region. Any other value reads as \"ready\"."],
  ["placeholder", "string", '"Send a message..."', "Textarea placeholder. A blank or non-string placeholder reads as the default."],
  ["maxFiles", "number", "5", "Most attachments the user can add; the rest go to onFilesRejected. A non-finite or non-number limit reads as 5; a negative one as 0 and a fractional one rounds down."],
  ["accept", "string", "-", "Accepted file types for the picker (the file input's accept). Dropped and pasted files are not filtered."],
  ["tools", "JSX.Element", "-", "Extra controls at the start of the footer, after the attach button (model picker, toggles)."],
  ["actions", "JSX.Element | ((api) => JSX.Element)", "-", "Extra actions right before the submit button. A function receives { submit(handler?), canSend() } to send the draft another way."],
  ["disabled", "boolean", "false", "Disables the text field and the Attach and Send buttons, and ignores dropped and pasted files. Only boolean true counts."],
  ["aria-label", "string", "\"Message\"", "Accessible name of the form; the textarea is always named \"Message\". A blank or non-string name reads as the default."],
  ["class / …", "string / form attributes", "-", "Extra class names; other attributes go on the <form>."],
];

/** Send that can fail: shows that the draft survives a rejected onSubmit. */
function FailingSend() {
  const [offline, setOffline] = createSignal(true);
  const [note, setNote] = createSignal("");
  const send = () => new Promise<void>((resolve, reject) => setTimeout(() => (offline() ? reject(new Error("You are offline")) : resolve()), 700));
  return (
    <>
      <PromptInput
        placeholder="Type, then send"
        onSubmit={() => { setNote(""); return send().then(() => setNote("Sent")); }}
        onSubmitError={(e) => setNote(`${(e as Error).message}. Your message is still here.`)}
        onFilesRejected={(fs) => setNote(`${fs.length} file(s) not attached: the limit is 2.`)}
        maxFiles={2}
        tools={<Button variant="ghost" size="sm" onClick={() => setOffline(!offline())}>{offline() ? "Go online" : "Go offline"}</Button>}
      />
      <Text size="sm" color="muted" role="status">{note()}</Text>
    </>
  );
}

export default function PromptInputPage() {
  const [log, setLog] = createSignal<PromptInputMessage[]>([]);
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  let timers: number[] = [];

  const send = (m: PromptInputMessage) => {
    timers.forEach(clearTimeout);
    setLog((l) => [...l, m]);
    setStatus("submitted");
    timers = [window.setTimeout(() => setStatus("streaming"), 800), window.setTimeout(() => setStatus("ready"), 3200)];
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
  tools={<Button variant="ghost" size="sm" onClick={() => setLog([])}>Clear chat</Button>}
  actions={(a) => (
    <Show when={status() === "streaming"}>
      <Button variant="ghost" size="sm" disabled={!a.canSend()} onClick={() => a.submit(send)}>Interrupt and send</Button>
    </Show>
  )}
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
          actions={(a) => (
            <Show when={status() === "streaming"}>
              <Button variant="ghost" size="sm" disabled={!a.canSend()} onClick={() => a.submit(send)}>Interrupt and send</Button>
            </Show>
          )}
        />
      </Example>

      <Section title="Usage">
        <Code code={`import { PromptInput } from "@neaguio/design-system";

// Return the Promise: the draft is cleared only when the send succeeds.
<PromptInput status={status()} onSubmit={(m) => api.send(m)} onSubmitError={showError} onStop={abort} />`} />
      </Section>

      <Section
        title="When the send fails"
        description="Return a Promise from onSubmit. While it is pending the field is busy (read-only, no second send); when it resolves the draft is cleared, when it rejects the draft stays so the user can retry. Report the error in onSubmitError: without it PromptInput re-throws, so a failing send is never silently swallowed. Files over maxFiles go to onFilesRejected."
      >
        <Example layout="column" align="stretch" class="pip__demo" code={`<PromptInput
  placeholder="Type, then send"
  onSubmit={() => { setNote(""); return api.send().then(() => setNote("Sent")); }} // return the Promise
  onSubmitError={(e) => setNote(\`\${(e as Error).message}. Your message is still here.\`)}
  onFilesRejected={(files) => setNote(\`\${files.length} file(s) not attached: the limit is 2.\`)}
  maxFiles={2}
  tools={<Button variant="ghost" size="sm" onClick={() => setOffline(!offline())}>{offline() ? "Go online" : "Go offline"}</Button>}
/>
<Text size="sm" color="muted" role="status">{note()}</Text>`}>
          <FailingSend />
        </Example>
      </Section>

      <Section
        title="Controlled"
        description="Pass value/onValueChange and files/onFilesChange to own the draft: restore it, prefill it, or add files dropped anywhere on the page. A successful send reports an empty value and list through the change handlers."
      >
        <Code code={`const [text, setText] = createSignal("");
const [files, setFiles] = createSignal<PromptInputAttachment[]>([]);

// A drop anywhere on the page lands in the composer.
const onPageDrop = (e: DragEvent) => {
  e.preventDefault();
  const added = [...(e.dataTransfer?.files ?? [])].map((file) => ({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type, file }));
  setFiles([...files(), ...added]);
};

<PromptInput value={text()} onValueChange={setText} files={files()} onFilesChange={setFiles} onSubmit={(m) => api.send(m)} />`} />
      </Section>

      <Section
        title="A second send action"
        description="actions renders right before the submit button. As a function it receives submit(handler?), which sends the current draft through another handler with the same busy/clear/keep rules (also while streaming, when the main button means Stop), and canSend()."
      >
        <Code code={`<PromptInput
  status={status()}
  onSubmit={(m) => api.send(m)}
  onStop={abort}
  actions={(a) => (
    <Button variant="ghost" size="sm" disabled={!a.canSend()} onClick={() => a.submit((m) => api.interruptAndSend(m))}>
      Interrupt and send
    </Button>
  )}
/>`} />
      </Section>

      <Section title="Sending" description="Enter sends and Shift+Enter inserts a newline; an Enter that confirms an IME composition does not send. Attach files with the picker (filtered by accept), by dropping them on the field or by pasting them. PromptInput does not upload them: each attachment carries the File it came from.">
        <Code code={`<PromptInput
  accept="image/*,application/pdf"
  onSubmit={({ text, attachments }) => {
    // file is absent only on attachments you passed in without one.
    const files = attachments.flatMap((a) => (a.file ? [a.file] : []));
    return api.send(text, files); // pending: the field is busy; resolved: the draft is cleared
  }}
/>`} />
      </Section>

      <Section title="Narrow hosts" description="In a 200px host the form keeps its declared width (border-box) and the footer wraps instead of pushing tools or Send past the host.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <PromptInput placeholder="Ask anything..." tools={<Button variant="ghost" size="sm">Clear chat</Button>} />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <PromptInput placeholder="Ask anything..." tools={<Button variant="ghost" size="sm">Clear chat</Button>} />
          </div>
        </Example>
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
            <>Pass model pickers or toggles through <code>tools</code>, and extra send actions through <code>actions</code>.</>,
            <>Return the send Promise from <code>onSubmit</code> so a failed send keeps the message.</>,
            <>Tell the user when files are over the limit, from <code>onFilesRejected</code>.</>,
          ]}
          dont={[
            <>Rely on the component to upload files; handle <code>attachments[].file</code> in <code>onSubmit</code>.</>,
            <>Catch the error inside <code>onSubmit</code> and resolve anyway: the draft is then cleared as if the send worked.</>,
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The form is named "Message" (or by <code>aria-label</code>), and so is the textarea.</li>
          <li>Icon buttons have labels; the send button is named "Stop generating" while submitted (a spinner that ignores presses) and streaming (Stop).</li>
          <li>Status changes are announced through a polite live region: "Sending", "Responding", "Something went wrong".</li>
          <li>While an onSubmit Promise is pending the form has <code>aria-busy</code>, the textarea is read-only (it keeps focus) and the send button shows a spinner.</li>
          <li>Attachments are a list named "Attachments". Backspace on an empty field removes the last one; each has a "Remove <em>name</em>" button, which hands focus to the next attachment's Remove, else the previous one's, else the textarea.</li>
          <li>Send, once a send clears the draft, Stop, when it leaves the draft empty, and Attach, when the files reach maxFiles, give focus to the textarea instead of dropping it.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
