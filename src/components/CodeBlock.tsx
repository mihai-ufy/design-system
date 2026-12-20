import "./CodeBlock.css";
import "./Snippet.css";
import { omit, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createCopy } from "./createCopy";

export interface CodeBlockProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Code to show and copy. One trailing newline is not shown as an empty line; the copy keeps it. */
  code: string;
  /** Label shown in the header (e.g. "tsx") when there is no `filename`; it applies no syntax highlighting. */
  language?: string;
  /** File name shown in the header, in place of `language`. */
  filename?: string;
  /** Numbers each line (default false); the numbers are CSS-generated, so they are not selected or copied. */
  lineNumbers?: boolean;
  /** Caps the height of the code area, which then scrolls (px number or CSS length such as "50vh"). Default: no cap. */
  maxHeight?: number | string;
}

export function CodeBlock(props: CodeBlockProps) {
  const rest = omit(props, "code", "language", "filename", "lineNumbers", "maxHeight", "class");
  const [copied, copy, failed] = createCopy();
  const lines = () => props.code.replace(/\n$/, "").split("\n");
  // The number gutter is as wide as the largest line number, so "100" does not spill into the code column.
  const gutter = () => `${String(lines().length).length}ch`;
  return (
    <div {...rest} class={["ds-codeblock", props.class]}>
      <div class="ds-codeblock__header">
        <span class="ds-codeblock__title">{props.filename ?? props.language ?? ""}</span>
        <button type="button" class="ds-snippet__copy" aria-label={failed() ? "Copy failed" : copied() ? "Copied" : "Copy code"} onClick={() => copy(props.code)}>
          {failed() ? "Copy failed" : copied() ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        class="ds-codeblock__pre" dir="ltr" tabindex="0"
        style={props.maxHeight === undefined ? { "--ds-codeblock-gutter": gutter() } : { "max-height": typeof props.maxHeight === "number" ? `${props.maxHeight}px` : props.maxHeight, "--ds-codeblock-gutter": gutter() }}
      ><code>
        <For each={lines()}>{(l, i) => (
          <span class="ds-codeblock__line" data-line={props.lineNumbers ? i() + 1 : undefined}>{l}{"\n"}</span>
        )}</For>
      </code></pre>
    </div>
  );
}
