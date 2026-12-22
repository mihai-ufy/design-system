import "./CodeBlock.css";
import "./Snippet.css";
import { omit, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createCopy } from "./createCopy";

/** A class value with no degenerate entries: a non-blank string, or an array with its non-string/blank entries dropped. A number such as `class={123}` draws no class at all. */
function cleanClass(value: unknown): string | string[] | undefined {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const cleaned: string[] = [];
    for (const entry of value) {
      const c = cleanClass(entry);
      if (typeof c === "string") cleaned.push(c);
      else if (c) cleaned.push(...c);
    }
    return cleaned.length ? cleaned : undefined;
  }
  return undefined;
}
/** A non-blank string, trimmed, or undefined: a blank or non-string header label falls back to the next one. */
const labelOf = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

/**
 * A height the pre can actually take: a finite positive number (px), or a CSS length/percentage/function such as
 * "50vh" or "calc(100% - 10px)". 0, negatives, NaN, infinities, unitless and unknown strings ("abc", "50") cap
 * nothing: 0 is the one that matters, since it is valid CSS and collapses the code area to an empty, scrollable strip.
 */
const capOf = (value: unknown): string | undefined => {
  if (typeof value === "number") return Number.isFinite(value) && value > 0 ? `${value}px` : undefined;
  if (typeof value !== "string") return undefined;
  const v = value.trim();
  const length = /^(\d*\.?\d+)(px|em|rem|%|vh|svh|dvh|vw|svw|dvw|ch|ex|cm|mm|in|pt|pc|q)$/.exec(v);
  if (length) return Number(length[1]) > 0 ? v : undefined;
  return /^(?:calc|min|max|clamp|var)\(.+\)$/.test(v) && !/[;{}]/.test(v) ? v : undefined;
};

export interface CodeBlockProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Code to show and copy. One trailing newline is not shown as an empty line; the copy keeps it. Any non-string reads as empty. */
  code: string;
  /** Label shown in the header (e.g. "tsx") when there is no usable `filename`; it applies no syntax highlighting. */
  language?: string;
  /** File name shown in the header, in place of a usable `language`. */
  filename?: string;
  /** Numbers each line (default false); the numbers are CSS-generated, so they are not selected or copied. Only boolean `true` counts. */
  lineNumbers?: boolean;
  /** Caps the height of the code area, which then scrolls (px number or CSS length such as "50vh"). Default: no cap. A value that is not a positive height reads as no cap. */
  maxHeight?: number | string;
}

export function CodeBlock(props: CodeBlockProps) {
  const rest = omit(props, "code", "language", "filename", "lineNumbers", "maxHeight", "class", "children");
  const [copied, copy, failed] = createCopy();
  const codeText = () => (typeof props.code === "string" ? props.code : "");
  // CRLF and lone CR split as lines too (copy keeps the original), so a Windows file does not draw a stray
  // carriage return at the end of every line. One trailing newline is not shown as an empty line.
  const lines = () => codeText().replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
  // The number gutter is as wide as the largest line number, so "100" does not spill into the code column.
  const gutter = () => `${String(lines().length).length}ch`;
  const cap = () => capOf(props.maxHeight);
  const style = () => (cap() === undefined
    ? { "--ds-codeblock-gutter": gutter() }
    : { "max-height": cap(), "--ds-codeblock-gutter": gutter() });
  return (
    <div {...rest} class={["ds-codeblock", cleanClass(props.class)]}>
      <div class="ds-codeblock__header">
        <span class="ds-codeblock__title">{labelOf(props.filename) ?? labelOf(props.language) ?? ""}</span>
        <button type="button" class="ds-snippet__copy" aria-label={failed() ? "Copy failed" : copied() ? "Copied" : "Copy code"} onClick={() => copy(codeText())}>
          {failed() ? "Copy failed" : copied() ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        class="ds-codeblock__pre" dir="ltr" tabindex="0"
        style={style()}
      ><code>
        <For each={lines()}>{(l, i) => (
          <span class="ds-codeblock__line" data-line={props.lineNumbers === true ? i() + 1 : undefined}>{l}{"\n"}</span>
        )}</For>
      </code></pre>
    </div>
  );
}
