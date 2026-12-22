import { createSignal, createMemo, createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronRight } from "@neaguio/design-system-icons/glyphs";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { createCopy } from "../createCopy";
import "./StackTrace.css";

export interface StackFrame {
  /** The trimmed line; a frame without a file location also loses its leading "at ". */
  raw: string;
  fn?: string;
  file?: string;
  line?: number;
  col?: number;
  /** True for node_modules, node: and internal/ frames, and for frames without a file location (e.g. `new Promise (<anonymous>)`). */
  internal: boolean;
}

export interface ParsedStackTrace {
  type: string;
  message: string;
  frames: StackFrame[];
}

// The column is optional: V8 also emits `at fn (file:line)` with no column, which is a located frame, not an internal one.
const FRAME_RE = /^\s*at\s+(?:(.+?)\s+\()?(.+?):(\d+)(?::(\d+))?\)?\s*$/;

/** A line/column past the safe-integer range (e.g. a 400-digit number) clamps instead of becoming Infinity, so the frame stays located. */
const safeInt = (s: string | undefined): number | undefined => {
  if (s === undefined) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? Math.min(n, Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER;
};

/** Parses a V8-style stack string into error type (default "Error"), message and frames. A non-string reads as no trace. */
export function parseStackTrace(trace: string): ParsedStackTrace {
  const lines = (typeof trace === "string" ? trace : "").split("\n");
  const head: string[] = [];
  const frames: StackFrame[] = [];
  for (const l of lines) {
    if (/^\s*at\s/.test(l)) {
      const m = FRAME_RE.exec(l);
      const line = m ? safeInt(m[3]) : undefined;
      if (m && line !== undefined) {
        const file = m[2];
        frames.push({
          raw: l.trim(), fn: m[1], file, line, col: safeInt(m[4]),
          internal: /node_modules|^node:|\(internal|^internal\//.test(file),
        });
      } else frames.push({ raw: l.trim().replace(/^at\s+/, ""), internal: true });
    } else if (!frames.length) head.push(l);
  }
  // Leading blank lines are not the error line: trim before looking for a "Type: message" prefix.
  const first = head.join("\n").trim();
  const idx = first.indexOf(":");
  const hasType = idx > 0 && /^[A-Za-z_$][\w$.]*$/.test(first.slice(0, idx));
  return {
    type: hasType ? first.slice(0, idx) : "Error",
    message: (hasType ? first.slice(idx + 1) : first).trim(),
    frames,
  };
}

export interface StackTraceProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Raw stack trace text (V8 format). A non-string reads as no trace. */
  trace: string;
  /** Whether the frames list starts expanded. Default true; only `true` opens it, any other value starts collapsed. */
  defaultOpen?: boolean;
  /** Whether internal frames (see StackFrame.internal) start visible; a checkbox toggles them. Default false; only `true` shows them. */
  defaultShowInternal?: boolean;
  /** Called with the frame when a frame with a file location is pressed. Without it those frames are disabled buttons. */
  onFrameClick?: (frame: StackFrame) => void;
}

/**
 * Failed tool call with a copy button and a collapsible, filterable list of stack frames. The root is a group named
 * "Stack trace" unless a non-blank `aria-label` says otherwise.
 */
export function StackTrace(props: StackTraceProps) {
  const rest = omit(props, "trace", "defaultOpen", "defaultShowInternal", "onFrameClick", "class", "aria-label");
  const parsed = createMemo(() => parseStackTrace(props.trace));
  // Only a real boolean counts: any other value (e.g. "false") reads as the default.
  const [open, setOpen] = createSignal(props.defaultOpen === undefined ? true : props.defaultOpen === true);
  const [showInternal, setShowInternal] = createSignal(props.defaultShowInternal === true);
  const [copied, copy] = createCopy();
  const visible = createMemo(() => parsed().frames.filter((f) => showInternal() || !f.internal));
  const hidden = () => parsed().frames.filter((f) => f.internal).length;
  const id = `ds-st-${createUniqueId()}`;

  // A blank name would unname the group; only a non-blank aria-label replaces the default.
  const name = typeof props["aria-label"] === "string" && props["aria-label"].trim().length > 0 ? props["aria-label"] : "Stack trace";
  return (
    <div role="group" {...rest} class={["ds-stacktrace", props.class]} aria-label={name}>
      <div class="ds-stacktrace__header">
        <button type="button" class="ds-stacktrace__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id}
          onClick={() => setOpen((o) => !o)}>
          <Icon name="chevron-right" fallback={chevronRight} size="sm" class="ds-stacktrace__chev" />
          <Badge tone="danger" mono size="sm">{parsed().type}</Badge>
          <span class="ds-stacktrace__message">{parsed().message}</span>
        </button>
        <Button size="sm" variant="ghost" onClick={() => copy(typeof props.trace === "string" ? props.trace : "")} aria-label="Copy stack trace">
          {copied() ? "Copied" : "Copy"}
        </Button>
      </div>
      <Show when={open() && parsed().frames.length > 0}>
        <div class="ds-stacktrace__body" id={id}>
          <Show when={hidden() > 0}>
            <div class="ds-stacktrace__filter">
              <Checkbox size="sm" checked={showInternal()} onChange={setShowInternal}
                label={`Show ${hidden()} internal frame${hidden() === 1 ? "" : "s"}`} />
            </div>
          </Show>
          <Show when={visible().length > 0}>
          <ol class="ds-stacktrace__frames" dir="ltr">
            <For each={visible()}>{(f) => (
              <li class={["ds-stacktrace__frame", f.internal && "ds-stacktrace__frame--internal"]}>
                <Show when={f.file} fallback={<span class="ds-stacktrace__fn">{f.raw}</span>}>
                  <button type="button" class="ds-stacktrace__frame-btn" disabled={!props.onFrameClick}
                    onClick={() => props.onFrameClick?.(f)}>
                    <span class="ds-stacktrace__fn">{f.fn ?? "<anonymous>"}</span>
                    <span class="ds-stacktrace__loc">{f.file}:{f.line}{f.col !== undefined ? `:${f.col}` : ""}</span>
                  </button>
                </Show>
              </li>
            )}</For>
          </ol>
          </Show>
        </div>
      </Show>
    </div>
  );
}
