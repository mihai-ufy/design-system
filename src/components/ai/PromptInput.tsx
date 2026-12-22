import { createEffect, createSignal, For, onSettled, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { arrowUp, paperclip, squareFilled, x as xGlyph } from "../../icons/glyphs";
import { Button } from "../Button";
import { Badge } from "../Badge";
import { useControllable } from "../useControllable";
import { onWidthChange } from "../onWidthChange";
import "./PromptInput.css";

export type PromptInputStatus = "ready" | "submitted" | "streaming" | "error";

/** One attachment. Files the user adds get a generated id and their File; pass your own ids for files you add. */
export interface PromptInputAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File;
}

/** What onSubmit receives: the trimmed text and the attachments. */
export interface PromptInputMessage {
  text: string;
  attachments: PromptInputAttachment[];
}

/** What a render-function `actions` slot receives. */
export interface PromptInputActionsApi {
  /**
   * Sends the current draft through `handler` (default: onSubmit) with the same rules as the send button: busy while
   * pending, cleared on success, kept on failure (the error goes to onSubmitError). Works while streaming, e.g. for
   * "Interrupt and send"; does nothing while canSend() is false. Resolves when the send settles; rejects with the
   * handler's error when there is no onSubmitError.
   */
  submit: (handler?: (message: PromptInputMessage) => unknown) => Promise<void>;
  /** True when there is text (not only whitespace) or an attachment, the field is not disabled and no send is pending. */
  canSend: () => boolean;
}

export interface PromptInputProps extends Omit<JSX.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** The text (controlled). Pair with onValueChange. */
  value?: string;
  /** Initial text when uncontrolled. Default "". A non-string value reads as "". */
  defaultValue?: string;
  /** Called with the new text on every edit, and with "" when a send succeeds. */
  onValueChange?: (value: string) => void;
  /** The attachments (controlled). Pair with onFilesChange; also the way to add files from outside, e.g. a page-wide drop. */
  files?: PromptInputAttachment[];
  /** Initial attachments when uncontrolled. Default []. Non-array lists and entries without a non-blank name drop; duplicate ids keep their first. */
  defaultFiles?: PromptInputAttachment[];
  /** Called with the new list when the user attaches or removes files, and with [] when a send succeeds. */
  onFilesChange?: (files: PromptInputAttachment[]) => void;
  /**
   * Called with the trimmed text and attachments when the user sends. May return a Promise: while it is pending the
   * field is busy (read-only, no second send); the draft is cleared once it resolves and kept if it rejects.
   */
  onSubmit?: (message: PromptInputMessage) => unknown;
  /** Called when onSubmit (or a submit(handler) handler) throws or rejects (the draft is kept). Without it the error is re-thrown, so it is never swallowed. */
  onSubmitError?: (error: unknown, message: PromptInputMessage) => void;
  /** Called when the Stop button is pressed while status is "streaming". Enter never stops. */
  onStop?: () => void;
  /**
   * "submitted": the button, named "Stop generating", shows a spinner and ignores presses; "streaming": it is a Stop
   * button; "error" leaves Send. While submitted or streaming Enter does not send. Each status but "ready" is announced
   * in a polite live region ("Sending", "Responding", "Something went wrong"). Default "ready".
   */
  status?: PromptInputStatus;
  /** Textarea placeholder. Default "Send a message...". A blank or non-string placeholder reads as the default. */
  placeholder?: string;
  /** Disables the text field and the Attach and Send buttons, and ignores dropped and pasted files. Default false. Only boolean `true` counts. */
  disabled?: boolean;
  /** Most attachments the user can add (default 5). Files beyond it are not attached and go to onFilesRejected. A non-finite or non-number limit reads as 5; a negative one as 0 and a fractional one rounds down. */
  maxFiles?: number;
  /** Called with the files that were picked, dropped or pasted but not attached because maxFiles was reached. */
  onFilesRejected?: (files: File[], reason: "max-files") => void;
  /** Value for the file input's accept attribute: it filters the picker only, not dropped or pasted files. */
  accept?: string;
  /** Extra controls at the start of the footer, after the attach button (a model picker, toggles). */
  tools?: JSX.Element;
  /** Extra actions rendered right before the submit button, e.g. a second send action. A function receives submit() and canSend(). */
  actions?: JSX.Element | ((api: PromptInputActionsApi) => JSX.Element);
  /** Accessible name of the form. Default "Message"; the textarea is always named "Message". A blank or non-string name reads as the default. */
  "aria-label"?: string;
}

let uid = 0;

/** A usable name: a string with something in it, as given; anything else (blank, non-string) reads as undefined. */
const usableName = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/** A known status; anything else (including a mistyped string) reads as "ready", which has no announcement. */
const statusOf = (v: unknown): PromptInputStatus => (v === "submitted" || v === "streaming" || v === "error" ? v : "ready");

/** A whole attachment limit: a finite number clamps to 0 and rounds down; anything else reads as the default 5. */
const maxFilesOf = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 5);

/** A string value: a non-string reads as "", so a stray number never reaches `.trim()` or the textarea. */
const textOf = (v: unknown): string => (typeof v === "string" ? v : "");

/** Only entries with a non-blank name draw a chip; sizes clamp to a finite, non-negative number, ids keep their first
 * occurrence (a duplicate id would remove every chip sharing it), and a missing id falls back to name + position. */
function cleanFiles(list: unknown): PromptInputAttachment[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>(), out: PromptInputAttachment[] = [];
  for (const [i, e] of list.entries()) {
    if (!e || typeof e !== "object") continue;
    const entry = e as Partial<PromptInputAttachment>;
    const name = usableName(entry.name);
    if (!name) continue;
    const id = usableName(entry.id) ?? `${name}-${i}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ ...entry, id, name, size: typeof entry.size === "number" && Number.isFinite(entry.size) && entry.size > 0 ? entry.size : 0, type: typeof entry.type === "string" ? entry.type : "" });
  }
  return out;
}

function formatSize(n: number) {
  const size = typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

/** The extension of a file name ("gz" for "a.tar.gz"), or "" when there is none: a leading dot (".gitignore") or a trailing one ("archive.") is part of the name, not an extension. */
function fileExtension(name: string) {
  if (typeof name !== "string") return "";
  const dot = name.lastIndexOf(".");
  return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1) : "";
}

/** Screen-reader announcement per status. */
const STATUS_TEXT: Record<PromptInputStatus, string> = { ready: "", submitted: "Sending", streaming: "Responding", error: "Something went wrong" };

/**
 * Message composer: a textarea that grows with its text up to 200px (then scrolls), file attachments (picker, drop, paste)
 * and a send/stop button. Enter sends, Shift+Enter inserts a newline. Other attributes go on the <form>.
 */
export function PromptInput(props: PromptInputProps) {
  const rest = omit(props, "value", "defaultValue", "onValueChange", "files", "defaultFiles", "onFilesChange", "onSubmit", "onSubmitError", "onStop", "status", "placeholder", "disabled", "maxFiles", "onFilesRejected", "accept", "tools", "actions", "class", "aria-label");
  const [text, setText] = useControllable(() => (props.value === undefined ? undefined : textOf(props.value)), textOf(props.defaultValue), (v) => props.onValueChange?.(v));
  const [files, setFiles] = useControllable(() => (props.files === undefined ? undefined : cleanFiles(props.files)), cleanFiles(props.defaultFiles), (v) => props.onFilesChange?.(v));
  const [dragging, setDragging] = createSignal(false);
  const [pending, setPending] = createSignal(false);
  let ta!: HTMLTextAreaElement;
  let fileInput!: HTMLInputElement;

  const status = () => statusOf(props.status);
  const disabled = () => props.disabled === true;
  const busy = () => status() === "submitted" || status() === "streaming";
  const maxFiles = () => maxFilesOf(props.maxFiles);
  const canSend = () => !disabled() && !pending() && (text().trim().length > 0 || files().length > 0);

  // A control of the field that is disabled under focus (Send once a send clears the draft or Stop leaves it empty, Attach
  // when the files fill it up, an `actions` button) gives focus to the text field, where the next message is typed.
  createEffect(() => [text(), files(), pending(), status(), disabled()], () => {
    const a = document.activeElement;
    if (a && a !== ta && (a as HTMLButtonElement).disabled && ta.form?.contains(a)) ta.focus();
  }, { defer: true });

  // Fit the textarea to its text however it changed: typing, a controlled value, or the clear after a send.
  const fit = () => {
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  };
  createEffect(text, fit);
  // ...and when its width changes (a narrower window rewraps the text onto more lines).
  onSettled(() => onWidthChange(ta, fit));

  const addFiles = (list: FileList | File[] | null | undefined) => {
    if (!list || disabled() || pending()) return;
    const room = Math.max(0, maxFiles() - files().length);
    const incoming = Array.from(list), accepted = incoming.slice(0, room), rejected = incoming.slice(room);
    if (accepted.length) setFiles([...files(), ...accepted.map((f) => ({ id: `pi-${++uid}`, name: f.name, size: f.size, type: f.type, file: f }))]);
    if (rejected.length) props.onFilesRejected?.(rejected, "max-files");
  };

  const submit: PromptInputActionsApi["submit"] = async (handler) => {
    if (!canSend()) return;
    const message = { text: text().trim(), attachments: files() };
    setPending(true);
    try {
      await (handler ?? props.onSubmit)?.(message);
    } catch (error) {
      if (!props.onSubmitError) throw error;
      props.onSubmitError(error, message);
      return;
    } finally {
      setPending(false);
    }
    setText("");
    setFiles([]);
  };

  return (
    <form
      {...rest}
      class={["ds-pi", dragging() && "ds-pi--drag", disabled() && "ds-pi--disabled", props.class]}
      aria-label={usableName(props["aria-label"]) ?? "Message"}
      aria-busy={pending() ? "true" : undefined}
      onSubmit={(e) => { e.preventDefault(); if (busy()) props.onStop?.(); else void submit(); }}
      onDragOver={(e) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer?.files); }}
    >
      <Show when={files().length > 0}>
        <ul class="ds-pi__files" aria-label="Attachments">
          <For each={files()}>{(f) => (
            <li class="ds-pi__file">
              <Show when={fileExtension(f.name)}>{(ext) => <Badge tone="neutral" mono>{ext().slice(0, 4).toUpperCase()}</Badge>}</Show>
              <span class="ds-pi__file-name" title={f.name}>{f.name}</span>
              <span class="ds-pi__file-size">{formatSize(f.size)}</span>
              <button type="button" class="ds-pi__file-remove" aria-label={`Remove ${f.name}`} disabled={pending()}
                onClick={(e) => {
                  // Focus goes to the next file's Remove, else the previous one's, else the text field: not to <body>.
                  const li = e.currentTarget.closest("li")!;
                  const next = (li.nextElementSibling ?? li.previousElementSibling)?.querySelector<HTMLElement>(".ds-pi__file-remove");
                  setFiles(files().filter((x) => x.id !== f.id));
                  (next ?? ta).focus();
                }}><Icon name="x" fallback={xGlyph} size="xs" /></button>
            </li>
          )}</For>
        </ul>
      </Show>
      <textarea
        ref={ta}
        class="ds-pi__textarea"
        rows={1}
        placeholder={usableName(props.placeholder) ?? "Send a message..."}
        disabled={disabled()}
        readonly={pending()}
        aria-label="Message"
        value={text()}
        onInput={(e) => setText(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy()) void submit(); }
          else if (e.key === "Backspace" && !pending() && text() === "" && files().length) setFiles(files().slice(0, -1));
        }}
        onPaste={(e) => {
          const pasted = Array.from(e.clipboardData?.files ?? []);
          if (pasted.length) { e.preventDefault(); addFiles(pasted); }
        }}
      />
      <div class="ds-pi__footer">
        <div class="ds-pi__tools">
          <input ref={fileInput} type="file" multiple hidden accept={usableName(props.accept)} tabindex={-1}
            onChange={(e) => { addFiles(e.currentTarget.files); e.currentTarget.value = ""; }} />
          <Button variant="ghost" size="sm" shape="circle" aria-label="Attach files" disabled={disabled() || pending() || files().length >= maxFiles()}
            onClick={() => fileInput.click()}><Icon name="paperclip" fallback={paperclip} size="sm" /></Button>
          {props.tools}
        </div>
        <div class="ds-pi__actions">
          {typeof props.actions === "function" ? props.actions({ submit, canSend }) : props.actions}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            shape="circle"
            loading={status() === "submitted" || pending()}
            // While a send is pending it is loading (still focused, so a failed send can be retried from it), not disabled.
            disabled={disabled() || (!busy() && !pending() && !canSend())}
            aria-label={busy() ? "Stop generating" : "Send message"}
          >
            {/* Filled square: a solid stop glyph reads better than an outline on the primary button. */}
            {status() === "streaming" ? <Icon name="square-filled" fallback={squareFilled} size="xs" /> : status() === "submitted" ? null : <Icon name="arrow-up" fallback={arrowUp} size="sm" />}
          </Button>
        </div>
      </div>
      <span class="ds-pi__status" role="status" aria-live="polite">
        {STATUS_TEXT[status()]}
      </span>
    </form>
  );
}
