import { For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "../Button";
import { callHandler } from "../callHandler";
import { isRtl, rovingIndex } from "../roving";
import "./Suggestion.css";

const namedLabel = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);

export interface SuggestionsProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the group; an aria-label attribute is ignored. A blank name reads as "Suggestions". Default "Suggestions". */
  label?: string;
}

/**
 * Horizontally scrollable row of suggestion chips (a group). Left/Right arrows (swapped in RTL) move focus between its
 * enabled buttons, wrapping at the ends; Home and End jump to the first and last. Modified arrows (Ctrl, Shift, ...)
 * are left alone. `onKeyDown` runs first, and preventDefault() in it skips the move. Other div attributes are
 * forwarded; role is always "group".
 */
export function Suggestions(props: SuggestionsProps) {
  const rest = omit(props, "label", "class", "children", "onKeyDown");
  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element }) => {
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const n = rovingIndex(e.key, i, items.length, { rtl: isRtl(e.currentTarget) });
    if (n === undefined) return;
    e.preventDefault();
    items[n].focus();
    // Focusing alone scrolls only far enough to reveal the chip's start, leaving a wide chip half-clipped.
    if (typeof items[n].scrollIntoView === "function") items[n].scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  return (
    <div {...rest} role="group" aria-label={namedLabel(props.label, "Suggestions")} class={["ds-suggestions", props.class]} onKeyDown={onKeyDown}>
      {props.children}
    </div>
  );
}

export interface SuggestionProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The prompt text sent on click. Also used as the label if no children. A blank suggestion with no label draws nothing. */
  suggestion: string;
  /** Called with `suggestion` (not the children) on click. Runs after `onClick`; preventDefault() in it skips sending. */
  onSuggestionClick?: (suggestion: string) => void;
  /** Default "secondary"; any other value reads as "secondary". */
  variant?: "secondary" | "primary" | "ghost";
  /** Height and padding. Default "sm"; any other value reads as "sm". */
  size?: "sm" | "md";
}

/** A single pill button that sends a short prompt. Other button attributes are forwarded; type defaults to "button". */
export function Suggestion(props: SuggestionProps) {
  const rest = omit(props, "suggestion", "onSuggestionClick", "variant", "size", "children", "class", "onClick");
  const variant = () => (props.variant === "primary" || props.variant === "ghost" ? props.variant : "secondary");
  const size = () => (props.size === "md" ? "md" : "sm");
  const hasLabel = () => typeof props.children === "string" ? props.children.trim().length > 0 : props.children != null;
  if (typeof props.suggestion !== "string" || !props.suggestion.trim()) {
    if (!hasLabel()) return null;
  }
  return (
    <Button
      {...rest}
      shape="pill"
      variant={variant()}
      size={size()}
      class={["ds-suggestion", props.class]}
      onClick={(e) => {
        callHandler(props.onClick, e);
        if (!e.defaultPrevented && typeof props.suggestion === "string" && props.suggestion.trim()) props.onSuggestionClick?.(props.suggestion);
      }}
    >
      {typeof props.children === "string" && !props.children.trim() ? props.suggestion : props.children ?? props.suggestion}
    </Button>
  );
}

/** A Suggestions row with one default Suggestion per string; `label` names it. Takes no class or other attributes.
 *  Non-string, blank and duplicate items drop (first occurrence wins); a non-array `items` draws an empty row. */
export function SuggestionList(props: { items: string[]; onSelect?: (s: string) => void; label?: string }) {
  const items = () => {
    if (!Array.isArray(props.items)) return [];
    const seen = new Set<string>();
    return props.items.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      .map((s) => s.trim())
      .filter((s) => { if (seen.has(s)) return false; seen.add(s); return true; });
  };
  return (
    <Suggestions label={props.label}>
      <For each={items()}>{(s) => <Suggestion suggestion={s} onSuggestionClick={props.onSelect} />}</For>
    </Suggestions>
  );
}
