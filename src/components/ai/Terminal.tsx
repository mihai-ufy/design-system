import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { terminal } from "../../icons/glyphs";
import { Button } from "../Button";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { createCopy } from "../createCopy";
import "./Terminal.css";

export interface TerminalProps {
  /** Raw output, may contain ANSI SGR colour codes. */
  output: string;
  /** Shows a spinner and a blinking cursor while output is arriving. */
  streaming?: boolean;
  title?: JSX.Element;
  /** The command that was run, shown in the header. */
  command?: string;
  /** Called when the Clear button is pressed; Clear is hidden when omitted. */
  onClear?: () => void;
  /**
   * Max height of the scroll area: a number of pixels (default 320) or any CSS length ("50vh", "none").
   * To fill a flex parent, pass "none" and stretch the Terminal itself (e.g. `flex: 1` via `class`).
   */
  maxHeight?: number | string;
  class?: string;
}

const COLORS = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[([0-9;]*)m/g;

interface Span { text: string; cls: string }

/** Parses ANSI SGR codes (colours, bold, dim) into classed spans. */
export function parseAnsi(input: string): Span[] {
  const out: Span[] = [];
  let fg = "", bold = false, dim = false, last = 0;
  const push = (text: string) => {
    if (!text) return;
    const cls = [fg && `ds-terminal__fg-${fg}`, bold && "ds-terminal__bold", dim && "ds-terminal__dim"].filter(Boolean).join(" ");
    out.push({ text, cls });
  };
  for (const m of input.matchAll(ANSI)) {
    push(input.slice(last, m.index));
    last = m.index! + m[0].length;
    for (const code of (m[1] || "0").split(";").map(Number)) {
      if (code === 0) { fg = ""; bold = false; dim = false; }
      else if (code === 1) bold = true;
      else if (code === 2) dim = true;
      else if (code === 22) { bold = false; dim = false; }
      else if (code >= 30 && code <= 37) fg = COLORS[code - 30];
      else if (code >= 90 && code <= 97) fg = COLORS[code - 90];
      else if (code === 39) fg = "";
    }
  }
  push(input.slice(last));
  return out;
}

const stripAnsi = (s: string) => s.replace(ANSI, "");

/** Terminal output panel with ANSI colours, auto-scroll, copy and clear. */
export function Terminal(props: TerminalProps) {
  let scroller!: HTMLDivElement;
  const [stick, setStick] = createSignal(true);
  const [copied, copy] = createCopy();
  const spans = createMemo(() => parseAnsi(props.output));

  const toEnd = () => { scroller.scrollTop = scroller.scrollHeight; };
  createEffect(
    () => props.output,
    () => {
      if (untrack(stick) && scroller) toEnd();
    },
  );

  const onScroll = () => {
    setStick(scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 24);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "End") toEnd();
    else if (e.key === "Home") scroller.scrollTop = 0;
  };

  return (
    <div class={["ds-terminal", props.class]}>
      <div class="ds-terminal__header">
        <span class="ds-terminal__title">
          <Icon name="terminal" fallback={terminal} size="xs" />
          {props.title ?? "Terminal"}
        </span>
        <Show when={props.command}><code class="ds-terminal__cmd" dir="ltr">{props.command}</code></Show>
        <span class="ds-terminal__spacer" />
        <Show when={props.streaming}>
          <Badge tone="info" size="sm"><Spinner size="sm" /> Running</Badge>
        </Show>
        <Button size="sm" variant="ghost" onClick={() => copy(stripAnsi(props.output))} disabled={!props.output} aria-label="Copy output">
          {copied() ? "Copied" : "Copy"}
        </Button>
        <Show when={props.onClear}>
          {/* aria-disabled, not disabled: Clear empties the output, and a disabled button would drop focus to <body>. */}
          <Button size="sm" variant="ghost" onClick={() => props.onClear?.()} aria-disabled={props.output ? undefined : "true"} aria-label="Clear output">Clear</Button>
        </Show>
      </div>
      <div
        ref={scroller}
        class="ds-terminal__body"
        role="log"
        aria-live="off"
        aria-label="Terminal output"
        tabindex="0"
        style={{ "max-height": typeof props.maxHeight === "string" ? props.maxHeight : `${props.maxHeight ?? 320}px` }}
        onScroll={onScroll}
        onKeyDown={onKey}
      >
        <pre class="ds-terminal__pre" dir="ltr">
          <Show when={props.output} fallback={<span class="ds-terminal__dim">No output yet.</span>}>
            <For each={spans()}>{(s) => <span class={s.cls}>{s.text}</span>}</For>
          </Show>
          <Show when={props.streaming}><span class="ds-terminal__cursor" aria-hidden="true" /></Show>
        </pre>
      </div>
      <Show when={!stick() && props.streaming}>
        <Button class="ds-terminal__jump" size="sm" variant="secondary" shape="pill"
          onClick={() => { toEnd(); setStick(true); }}>
          Jump to latest
        </Button>
      </Show>
    </div>
  );
}
