import { createSignal, createMemo, createUniqueId, onCleanup, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import { Button } from "../Button";
import "./StackTrace.css";

export interface StackFrame {
  raw: string;
  fn?: string;
  file?: string;
  line?: number;
  col?: number;
  /** True for node_modules / node: / internal frames. */
  internal: boolean;
}

export interface ParsedStackTrace {
  type: string;
  message: string;
  frames: StackFrame[];
}

const FRAME_RE = /^\s*at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?\s*$/;

/** Parses a V8-style stack string into error type, message and frames. */
export function parseStackTrace(trace: string): ParsedStackTrace {
  const lines = trace.split("\n");
  const head: string[] = [];
  const frames: StackFrame[] = [];
  for (const l of lines) {
    if (/^\s*at\s/.test(l)) {
      const m = FRAME_RE.exec(l);
      if (m) {
        const file = m[2];
        frames.push({
          raw: l.trim(), fn: m[1], file, line: +m[3], col: +m[4],
          internal: /node_modules|^node:|\(internal|^internal\//.test(file),
        });
      } else frames.push({ raw: l.trim().replace(/^at\s+/, ""), internal: true });
    } else if (!frames.length) head.push(l);
  }
  const first = head.join("\n");
  const idx = first.indexOf(":");
  const hasType = idx > 0 && /^[A-Za-z_$][\w$.]*$/.test(first.slice(0, idx));
  return {
    type: hasType ? first.slice(0, idx) : "Error",
    message: (hasType ? first.slice(idx + 1) : first).trim(),
    frames,
  };
}

export interface StackTraceProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Raw stack trace text (V8 format). */
  trace: string;
  /** Whether the frames list starts expanded. */
  defaultOpen?: boolean;
  /** Whether internal (node_modules / node:) frames start visible. */
  defaultShowInternal?: boolean;
  /** Called when a frame with a file location is clicked. */
  onFrameClick?: (frame: StackFrame) => void;
}

/** Failed tool call with a collapsible, filterable list of stack frames. */
export function StackTrace(props: StackTraceProps) {
  const parsed = createMemo(() => parseStackTrace(props.trace));
  const [open, setOpen] = createSignal(props.defaultOpen ?? true);
  const [showInternal, setShowInternal] = createSignal(props.defaultShowInternal ?? false);
  const [copied, setCopied] = createSignal(false);
  const visible = createMemo(() => parsed().frames.filter((f) => showInternal() || !f.internal));
  const hidden = () => parsed().frames.length - parsed().frames.filter((f) => !f.internal).length;
  const id = `ds-st-${createUniqueId()}`;

  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  const copy = async () => {
    try { await navigator.clipboard.writeText(props.trace); } catch { /* ignore */ }
    setCopied(true);
    clearTimeout(timer);
    timer = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div class={`ds-stacktrace ${props.class ?? ""}`} role="group" aria-label="Stack trace">
      <div class="ds-stacktrace__header">
        <button type="button" class="ds-stacktrace__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id}
          onClick={() => setOpen(!open())}>
          <svg class="ds-stacktrace__chev" viewBox="0 0 16 16" width="16" height="16" fill="none"
            stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 4l4 4-4 4" />
          </svg>
          <Badge tone="danger" mono size="sm">{parsed().type}</Badge>
          <span class="ds-stacktrace__message">{parsed().message}</span>
        </button>
        <Button size="sm" variant="ghost" onClick={copy} aria-label="Copy stack trace">
          {copied() ? "Copied" : "Copy"}
        </Button>
      </div>
      <Show when={open()}>
        <div class="ds-stacktrace__body" id={id}>
          <Show when={hidden() > 0}>
            <label class="ds-stacktrace__filter">
              <input type="checkbox" checked={showInternal()} onChange={(e) => setShowInternal(e.currentTarget.checked)} />
              Show {hidden()} internal frame{hidden() === 1 ? "" : "s"}
            </label>
          </Show>
          <ol class="ds-stacktrace__frames" dir="ltr">
            <For each={visible()}>{(f) => (
              <li class={f.internal ? "ds-stacktrace__frame ds-stacktrace__frame--internal" : "ds-stacktrace__frame"}>
                <Show when={f.file} fallback={<span class="ds-stacktrace__fn">{f.raw}</span>}>
                  <button type="button" class="ds-stacktrace__frame-btn" disabled={!props.onFrameClick}
                    onClick={() => props.onFrameClick?.(f)}>
                    <span class="ds-stacktrace__fn">{f.fn ?? "<anonymous>"}</span>
                    <span class="ds-stacktrace__loc">{f.file}:{f.line}:{f.col}</span>
                  </button>
                </Show>
              </li>
            )}</For>
          </ol>
        </div>
      </Show>
    </div>
  );
}
