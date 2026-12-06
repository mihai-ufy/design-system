import type { JSX } from "@solidjs/web";
import "./Popover.css";
import "./ContextCard.css";
import { createHoverOverlay } from "./hoverOverlay";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import type { Placement } from "./floating";

export interface ContextCardProps {
  /** Trigger content, rendered inside the anchor that reveals the card on hover or focus. */
  children: JSX.Element;
  /** Card content. */
  content: JSX.Element;
  /** Link target for the trigger. Without it the anchor takes no keyboard focus, so only hover opens the card. */
  href?: string;
  /**
   * Preferred side (default `bottom-start`), flipped or shifted to stay in the viewport. `start`/`end` and the
   * `-start`/`-end` alignments follow the text direction.
   */
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left" | "start" | "end";
  /** Milliseconds the pointer or focus rests on the trigger before the card opens (default 300). */
  openDelay?: number;
  /**
   * Milliseconds after the pointer and focus leave the trigger and card before it closes (default 200); Escape and a
   * press outside close it at once.
   */
  closeDelay?: number;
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
    openDelay: () => props.openDelay ?? 300,
    closeDelay: () => props.closeDelay ?? 200,
  });
  return (
    <>
      <a {...overlay.triggerProps} {...overlay.dataset()} class="ds-contextcard__trigger" href={props.href}>
        {props.children}
      </a>
      <overlay.Content
        class="ds-popover ds-contextcard"
        placement={resolvePlacement(props.placement ?? "bottom-start", dir()) as Placement}
        gutter={6}
        dir={dir()}
      >
        {props.content}
      </overlay.Content>
    </>
  );
}
