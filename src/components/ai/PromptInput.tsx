import { createSignal, For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons";
import { Button } from "../Button";
import { Badge } from "../Badge";
import "./PromptInput.css";

export type PromptInputStatus = "ready" | "submitted" | "streaming" | "error";

export interface PromptInputAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File;
}

export interface PromptInputMessage {
  text: string;
  attachments: PromptInputAttachment[];
}

export interface PromptInputProps extends Omit<JSX.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Called with the trimmed text and attachments when the user sends. The field is cleared afterwards. */
  onSubmit?: (message: PromptInputMessage) => void;
  /** Called when the submit button is pressed while streaming. */
  onStop?: () => void;
  status?: PromptInputStatus;
  placeholder?: string;
  disabled?: boolean;
  maxFiles?: number;
  /** Value for the file input's accept attribute. */
  accept?: string;
  /** Extra controls rendered in the footer, left of the submit button. */
  tools?: JSX.Element;
  "aria-label"?: string;
}

let uid = 0;

function formatSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function PaperclipIcon() {
  return <Icon name="paperclip" size="sm" />;
}
function SendIcon() {
  return <Icon name="arrow-up" size="sm" />;
}
/** Filled square: a solid stop glyph reads better than an outline on the primary button. */
function StopIcon() {
  return <Icon name="square-filled" size="xs" />;
}
function CloseIcon() {
  return <Icon name="x" size="xs" />;
}

/** Message composer with auto-growing textarea, file attachments (button, drop, paste) and a send/stop button. */
export function PromptInput(props: PromptInputProps) {
  const rest = omit(props, "onSubmit", "onStop", "status", "placeholder", "disabled", "maxFiles", "accept", "tools", "class", "aria-label");
  const [text, setText] = createSignal("");
  const [files, setFiles] = createSignal<PromptInputAttachment[]>([]);
  const [dragging, setDragging] = createSignal(false);
  let ta: HTMLTextAreaElement | undefined;
  let fileInput: HTMLInputElement | undefined;

  const status = () => props.status ?? "ready";
  const busy = () => status() === "submitted" || status() === "streaming";
  const canSend = () => !props.disabled && (text().trim().length > 0 || files().length > 0);

  const resize = () => {
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  };

  const addFiles = (list: FileList | File[] | null | undefined) => {
    if (!list || props.disabled) return;
    const max = props.maxFiles ?? 5;
    const incoming = Array.from(list).map((f) => ({ id: `pi-${++uid}`, name: f.name, size: f.size, type: f.type, file: f }));
    setFiles((cur) => [...cur, ...incoming].slice(0, max));
  };

  const submit = () => {
    if (busy()) { props.onStop?.(); return; }
    if (!canSend()) return;
    props.onSubmit?.({ text: text().trim(), attachments: files() });
    setText("");
    setFiles([]);
    if (ta) { ta.value = ""; resize(); }
  };

  return (
    <form
      {...rest}
      class={`ds-pi${dragging() ? " ds-pi--drag" : ""}${props.disabled ? " ds-pi--disabled" : ""} ${props.class ?? ""}`}
      aria-label={props["aria-label"] ?? "Message"}
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      onDragOver={(e) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer?.files); }}
    >
      <Show when={files().length > 0}>
        <ul class="ds-pi__files" aria-label="Attachments">
          <For each={files()}>{(f) => (
            <li class="ds-pi__file">
              <Badge tone="neutral" mono>{(f.name.split(".").pop() ?? "file").slice(0, 4).toUpperCase()}</Badge>
              <span class="ds-pi__file-name" title={f.name}>{f.name}</span>
              <span class="ds-pi__file-size">{formatSize(f.size)}</span>
              <button type="button" class="ds-pi__file-remove" aria-label={`Remove ${f.name}`}
                onClick={() => setFiles((cur) => cur.filter((x) => x.id !== f.id))}><CloseIcon /></button>
            </li>
          )}</For>
        </ul>
      </Show>
      <textarea
        ref={(el) => (ta = el)}
        class="ds-pi__textarea"
        rows={1}
        placeholder={props.placeholder ?? "Send a message..."}
        disabled={props.disabled}
        aria-label="Message"
        value={text()}
        onInput={(e) => { setText(e.currentTarget.value); resize(); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy()) submit(); }
          else if (e.key === "Backspace" && text() === "" && files().length) setFiles((cur) => cur.slice(0, -1));
        }}
        onPaste={(e) => {
          const pasted = Array.from(e.clipboardData?.files ?? []);
          if (pasted.length) { e.preventDefault(); addFiles(pasted); }
        }}
      />
      <div class="ds-pi__footer">
        <div class="ds-pi__tools">
          <input ref={(el) => (fileInput = el)} type="file" multiple hidden accept={props.accept} tabindex={-1}
            onChange={(e) => { addFiles(e.currentTarget.files); e.currentTarget.value = ""; }} />
          <Button variant="ghost" size="sm" shape="circle" aria-label="Attach files" disabled={props.disabled || files().length >= (props.maxFiles ?? 5)}
            onClick={() => fileInput?.click()}><PaperclipIcon /></Button>
          {props.tools}
        </div>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          shape="circle"
          loading={status() === "submitted"}
          disabled={props.disabled || (!busy() && !canSend())}
          aria-label={busy() ? "Stop generating" : "Send message"}
        >
          {status() === "streaming" ? <StopIcon /> : status() === "submitted" ? null : <SendIcon />}
        </Button>
      </div>
      <span class="ds-pi__status" role="status" aria-live="polite">
        {status() === "submitted" ? "Sending" : status() === "streaming" ? "Responding" : status() === "error" ? "Something went wrong" : ""}
      </span>
    </form>
  );
}
