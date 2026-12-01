import { For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "../Button";
import "./Suggestion.css";

export interface SuggestionsProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the group. */
  label?: string;
}

/** Horizontally scrollable row of suggestion chips with arrow-key navigation. */
export function Suggestions(props: SuggestionsProps) {
  const rest = omit(props, "label", "class", "children", "onKeyDown");
  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element }) => {
    const user = props.onKeyDown;
    if (typeof user === "function") user(e);
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (e.defaultPrevented || !keys.includes(e.key)) return;
    const items = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    let n = i;
    const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key === fwd) n = (i + 1) % items.length;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) n = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") n = 0;
    else n = items.length - 1;
    e.preventDefault();
    items[n].focus();
  };
  return (
    <div {...rest} role="group" aria-label={props.label ?? "Suggestions"} class={`ds-suggestions ${props.class ?? ""}`} onKeyDown={onKeyDown}>
      {props.children}
    </div>
  );
}

export interface SuggestionProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** The prompt text sent on click. Also used as the label if no children. */
  suggestion: string;
  onSuggestionClick?: (suggestion: string) => void;
  variant?: "secondary" | "primary" | "ghost";
  size?: "sm" | "md";
}

/** A single pill button that sends a short prompt. */
export function Suggestion(props: SuggestionProps) {
  const rest = omit(props, "suggestion", "onSuggestionClick", "variant", "size", "children", "class");
  return (
    <Button
      {...rest}
      shape="pill"
      variant={props.variant ?? "secondary"}
      size={props.size ?? "sm"}
      class={`ds-suggestion ${props.class ?? ""}`}
      onClick={() => props.onSuggestionClick?.(props.suggestion)}
    >
      {props.children ?? props.suggestion}
    </Button>
  );
}

/** Convenience: render a list of strings as suggestions. */
export function SuggestionList(props: { items: string[]; onSelect?: (s: string) => void; label?: string }) {
  return (
    <Suggestions label={props.label}>
      <For each={props.items}>{(s) => <Suggestion suggestion={s} onSuggestionClick={props.onSelect} />}</For>
    </Suggestions>
  );
}
