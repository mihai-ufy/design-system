import { createSignal, createMemo, createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { chevronRight } from "../../icons/glyphs";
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

const FRAME_RE = /^\s*at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?\s*$/;

/** Parses a V8-style stack string into error type (default "Error"), message and frames. */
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
  /** Whether the frames list starts expanded. Default true. */
  defaultOpen?: boolean;
  /** Whether internal frames (see StackFrame.internal) start visible; a checkbox toggles them. Default false. */
  defaultShowInternal?: boolean;
  /** Called with the frame when a frame with a file location is pressed. Without it those frames are disabled buttons. */
  onFrameClick?: (frame: StackFrame) => void;
}

/**
 * Failed tool call with a copy button and a collapsible, filterable list of stack frames. The root is a group named
 * "Stack trace" unless `aria-label` says otherwise.
 */
export function StackTrace(props: StackTraceProps) {
  const rest = omit(props, "trace", "defaultOpen", "defaultShowInternal", "onFrameClick", "class", "aria-label");
  const parsed = createMemo(() => parseStackTrace(props.trace));
  const [open, setOpen] = createSignal(props.defaultOpen ?? true);
  const [showInternal, setShowInternal] = createSignal(props.defaultShowInternal ?? false);
  const [copied, copy] = createCopy();
  const visible = createMemo(() => parsed().frames.filter((f) => showInternal() || !f.internal));
  const hidden = () => parsed().frames.filter((f) => f.internal).length;
  const id = `ds-st-${createUniqueId()}`;

  return (
    <div role="group" {...rest} class={["ds-stacktrace", props.class]} aria-label={props["aria-label"] ?? "Stack trace"}>
      <div class="ds-stacktrace__header">
        <button type="button" class="ds-stacktrace__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id}
          onClick={() => setOpen((o) => !o)}>
          <Icon name="chevron-right" fallback={chevronRight} size="sm" class="ds-stacktrace__chev" />
          <Badge tone="danger" mono size="sm">{parsed().type}</Badge>
          <span class="ds-stacktrace__message">{parsed().message}</span>
        </button>
        <Button size="sm" variant="ghost" onClick={() => copy(props.trace)} aria-label="Copy stack trace">
          {copied() ? "Copied" : "Copy"}
        </Button>
      </div>
      <Show when={open()}>
        <div class="ds-stacktrace__body" id={id}>
          <Show when={hidden() > 0}>
            <div class="ds-stacktrace__filter">
              <Checkbox size="sm" checked={showInternal()} onChange={setShowInternal}
                label={`Show ${hidden()} internal frame${hidden() === 1 ? "" : "s"}`} />
            </div>
          </Show>
          <ol class="ds-stacktrace__frames" dir="ltr">
            <For each={visible()}>{(f) => (
              <li class={["ds-stacktrace__frame", f.internal && "ds-stacktrace__frame--internal"]}>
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
