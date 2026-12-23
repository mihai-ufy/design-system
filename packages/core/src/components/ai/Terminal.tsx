import { createEffect, createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { terminal } from "@neaguio/design-system-icons/glyphs";
import { Button } from "../Button";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { createCopy } from "../createCopy";
import "./Terminal.css";

export interface TerminalProps {
  /** Raw output, may contain ANSI SGR colour codes. A non-string value reads as empty. */
  output: string;
  /** Shows a spinner and a blinking cursor while output is arriving. Only boolean `true` counts. */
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

/** Parses ANSI SGR codes (colours, bold, dim) into classed spans. Extended (256/truecolour) colours have no
 * token here, so they draw in the default colour: their operands are consumed, never read as codes of their own. */
export function parseAnsi(input: string): Span[] {
  if (typeof input !== "string") return [];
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
    const codes = (m[1] || "0").split(";").map((part) => (part === "" ? 0 : Number(part)));
    for (let i = 0; i < codes.length; i++) {
      const code = codes[i];
      // 38/48 take the following params: 5 + one palette index, or 2 + three RGB values.
      if (code === 38 || code === 48) {
        if (codes[i + 1] === 5) i += 2;
        else if (codes[i + 1] === 2) i += 4;
        continue;
      }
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
  const output = createMemo(() => (typeof props.output === "string" ? props.output : ""));
  const cmd = () => (typeof props.command === "string" && props.command.trim() ? props.command.trim() : undefined);
  const maxH = () => {
    const v = props.maxHeight;
    if (typeof v === "number") return Number.isFinite(v) && v > 0 ? `${v}px` : "320px";
    if (typeof v === "string") {
      const t = v.trim();
      if (t === "none" || t === "auto") return t;
      const length = /^(\d+(?:\.\d+)?)(px|%|vh|vw|svh|dvh|lvh|rem|em|ch|lh|vmin|vmax|cm|mm|in|pt|pc)?$/.exec(t);
      if (length && Number(length[1]) > 0) return length[2] ? t : `${t}px`;
    }
    return "320px";
  };
  const spans = createMemo(() => parseAnsi(output()));

  const toEnd = () => { scroller.scrollTop = scroller.scrollHeight; };
  createEffect(
    () => output(),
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
          {props.title || "Terminal"}
        </span>
        <Show when={cmd()}><code class="ds-terminal__cmd" dir="ltr">{cmd()}</code></Show>
        <span class="ds-terminal__spacer" />
        <Show when={props.streaming === true}>
          <Badge tone="info" size="sm"><Spinner size="sm" /> Running</Badge>
        </Show>
        <Button size="sm" variant="ghost" onClick={() => copy(stripAnsi(output()))} disabled={!output()} aria-label="Copy output">
          {copied() ? "Copied" : "Copy"}
        </Button>
        <Show when={props.onClear}>
          {/* aria-disabled, not disabled: Clear empties the output, and a disabled button would drop focus to <body>. */}
          <Button size="sm" variant="ghost" onClick={() => props.onClear?.()} aria-disabled={output() ? undefined : "true"} aria-label="Clear output">Clear</Button>
        </Show>
      </div>
      <div
        ref={scroller}
        class="ds-terminal__body"
        role="log"
        aria-live="off"
        aria-label="Terminal output"
        tabindex="0"
        style={{ "max-height": maxH() }}
        onScroll={onScroll}
        onKeyDown={onKey}
      >
        <pre class="ds-terminal__pre" dir="ltr">
          <Show when={output()} fallback={<span class="ds-terminal__dim">No output yet.</span>}>
            <For each={spans()}>{(s) => <span class={s.cls}>{s.text}</span>}</For>
          </Show>
          <Show when={props.streaming === true}><span class="ds-terminal__cursor" aria-hidden="true" /></Show>
        </pre>
      </div>
      <Show when={!stick() && props.streaming === true}>
        <Button class="ds-terminal__jump" size="sm" variant="secondary" shape="pill"
          onClick={() => { toEnd(); setStick(true); }}>
          Jump to latest
        </Button>
      </Show>
    </div>
  );
}
