import { For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "../Button";
import { callHandler } from "../callHandler";
import { isRtl, rovingIndex } from "../roving";
import "./Suggestion.css";

export interface SuggestionsProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the group; an aria-label attribute is ignored. Default "Suggestions". */
  label?: string;
}

/**
 * Horizontally scrollable row of suggestion chips (a group). Left/Right arrows (swapped in RTL) move focus between its
 * enabled buttons, wrapping at the ends; Home and End jump to the first and last. `onKeyDown` runs first, and
 * preventDefault() in it skips the move. Other div attributes are forwarded; role is always "group".
 */
export function Suggestions(props: SuggestionsProps) {
  const rest = omit(props, "label", "class", "children", "onKeyDown");
  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element }) => {
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const n = rovingIndex(e.key, i, items.length, { rtl: isRtl(e.currentTarget) });
    if (n === undefined) return;
    e.preventDefault();
    items[n].focus();
  };
  return (
    <div {...rest} role="group" aria-label={props.label ?? "Suggestions"} class={["ds-suggestions", props.class]} onKeyDown={onKeyDown}>
      {props.children}
    </div>
  );
}

export interface SuggestionProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** The prompt text sent on click. Also used as the label if no children. */
  suggestion: string;
  /** Called with `suggestion` (not the children) on click. */
  onSuggestionClick?: (suggestion: string) => void;
  /** Default "secondary". */
  variant?: "secondary" | "primary" | "ghost";
  /** Height and padding. Default "sm". */
  size?: "sm" | "md";
}

/** A single pill button that sends a short prompt. Other button attributes are forwarded; type defaults to "button". */
export function Suggestion(props: SuggestionProps) {
  const rest = omit(props, "suggestion", "onSuggestionClick", "variant", "size", "children", "class");
  return (
    <Button
      {...rest}
      shape="pill"
      variant={props.variant ?? "secondary"}
      size={props.size ?? "sm"}
      class={["ds-suggestion", props.class]}
      onClick={() => props.onSuggestionClick?.(props.suggestion)}
    >
      {props.children ?? props.suggestion}
    </Button>
  );
}

/** A Suggestions row with one default Suggestion per string; `label` names it. Takes no class or other attributes. */
export function SuggestionList(props: { items: string[]; onSelect?: (s: string) => void; label?: string }) {
  return (
    <Suggestions label={props.label}>
      <For each={props.items}>{(s) => <Suggestion suggestion={s} onSuggestionClick={props.onSelect} />}</For>
    </Suggestions>
  );
}
