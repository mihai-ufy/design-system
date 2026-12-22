import "./Snippet.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createCopy } from "./createCopy";

export interface SnippetProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onCopy"> {
  /** Command or text to show and copy. Shown on one line (it scrolls horizontally in a narrow strip); the copy keeps the text as passed. */
  text: string;
  /** Prompt glyph shown before the text (default "$"); an empty string hides it. */
  prompt?: string;
  /** Called with `text` on each click, before the clipboard write settles, so also when it fails. */
  onCopy?: (text: string) => void;
}

export function Snippet(props: SnippetProps) {
  const rest = omit(props, "text", "prompt", "onCopy", "class");
  const [copied, copy, failed] = createCopy();
  return (
    <div {...rest} class={["ds-snippet", props.class]}>
      <code class="ds-snippet__text" dir="ltr" data-prompt={props.prompt ?? "$"}>{props.text}</code>
      <button
        type="button"
        class="ds-snippet__copy"
        aria-label={failed() ? "Copy failed" : copied() ? "Copied" : "Copy to clipboard"}
        onClick={() => { copy(props.text); props.onCopy?.(props.text); }}
      >
        {failed() ? "Copy failed" : copied() ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
