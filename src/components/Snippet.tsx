import "./Snippet.css";
import { omit, createSignal, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface SnippetProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onCopy"> {
  /** Command or text to show and copy. */
  text: string;
  /** Prompt glyph shown before the text; empty string hides it. */
  prompt?: string;
  onCopy?: (text: string) => void;
}

/** Copies text and returns a signal that is true for 1.5s afterwards. Shared with CodeBlock. */
export function createCopy() {
  const [copied, setCopied] = createSignal(false);
  let timer: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(timer));
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch { return; }
    setCopied(true);
    clearTimeout(timer);
    timer = setTimeout(() => setCopied(false), 1500);
  };
  return [copied, copy] as const;
}

export function Snippet(props: SnippetProps) {
  const rest = omit(props, "text", "prompt", "onCopy", "class");
  const [copied, copy] = createCopy();
  return (
    <div {...rest} class={["ds-snippet", props.class]}>
      <code class="ds-snippet__text" dir="ltr" data-prompt={props.prompt ?? "$"}>{props.text}</code>
      <button
        type="button"
        class="ds-snippet__copy"
        aria-label={copied() ? "Copied" : "Copy to clipboard"}
        onClick={() => { copy(props.text); props.onCopy?.(props.text); }}
      >
        {copied() ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
