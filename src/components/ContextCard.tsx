import { Dynamic, type JSX } from "@solidjs/web";
import { Show } from "solid-js";
import "./Popover.css";
import "./ContextCard.css";
import { createHoverOverlay } from "./hoverOverlay";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import type { Placement } from "./floating";

export interface ContextCardProps {
  /** Trigger content, rendered inside the trigger that reveals the card on hover or focus. A blank one draws nothing. */
  children: JSX.Element;
  /** Card content. A blank one draws nothing. */
  content: JSX.Element;
  /** Link target for the trigger. Without it (or with a blank or dangerous one) the trigger is a `<button>` instead of a link; it still takes keyboard focus, so hover and focus both open the card. */
  href?: string;
  /**
   * Preferred side (default `bottom-start`), flipped or shifted to stay in the viewport. `start`/`end` and the
   * `-start`/`-end` alignments follow the text direction. An unknown one reads as `bottom-start`.
   */
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left" | "start" | "end";
  /** Milliseconds the pointer or focus rests on the trigger before the card opens (default 300). A non-finite value reads as the default, a negative one opens at once. */
  openDelay?: number;
  /**
   * Milliseconds after the pointer and focus leave the trigger and card before it closes (default 200); Escape and a
   * press outside close it at once. A non-finite value reads as the default, a negative one closes at once.
   */
  closeDelay?: number;
}

const PLACEMENTS = ["bottom-start", "bottom", "bottom-end", "top-start", "top", "top-end", "right", "left", "start", "end"] as const;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so a trigger never draws a dead or scriptable link.
 * Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL parser does,
 * so `java\tscript:` and `  javascript:` do not slip past the scheme test. As in Sources.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** A delay in whole milliseconds: a non-finite value reads as the default, a negative one as at once. */
const delay = (value: number | undefined, fallback: number): number =>
  (value !== undefined && Number.isFinite(value)) ? Math.max(0, Math.trunc(value)) : fallback;

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(value: unknown): boolean {
  if (value == null || typeof value === "boolean") return false;
  if (typeof value === "string" || typeof value === "number") return String(value).trim().length > 0;
  if (Array.isArray(value)) return value.some(hasContent);
  return true;
}

/**
 * Hover/focus preview card. Supplementary only; never put essential actions inside.
 * Built on the in-house hover overlay (src/components/hoverOverlay.tsx), like InlineCitationCard: Escape or a press
 * outside close it, the pointer can move onto the card, and Tab from the trigger reaches links inside it.
 */
export function ContextCard(props: ContextCardProps) {
  const dir = useOverlayDir();
  const overlay = createHoverOverlay({
    kind: "card",
    openDelay: () => delay(props.openDelay, 300),
    closeDelay: () => delay(props.closeDelay, 200),
  });
  const href = () => safeHref(props.href);
  // A blank trigger or card would open an empty box from an unnamed control; draw nothing instead.
  return (
    <Show when={hasContent(props.children) && hasContent(props.content)}>
      <>
        <Dynamic
          component={href() === undefined ? "button" : "a"}
          {...overlay.triggerProps}
          {...overlay.dataset()}
          class="ds-contextcard__trigger"
          href={href()}
          type={href() === undefined ? "button" : undefined}
        >
          {props.children}
        </Dynamic>
        <overlay.Content
          class="ds-popover ds-contextcard"
          placement={resolvePlacement(props.placement && (PLACEMENTS as readonly string[]).includes(props.placement) ? props.placement : "bottom-start", dir()) as Placement}
          gutter={6}
          dir={dir()}
        >
          {props.content}
        </overlay.Content>
      </>
    </Show>
  );
}
