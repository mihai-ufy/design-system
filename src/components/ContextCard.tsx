import type { Placement } from "@floating-ui/dom";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import "./ContextCard.css";
import { createHoverOverlay } from "./hoverOverlay";
import { resolvePlacement, useOverlayDir } from "./overlayDir";

export interface ContextCardProps {
  /** Element that reveals the card on hover or focus (rendered as a link-like anchor). */
  children: JSX.Element;
  /** Card content. */
  content: JSX.Element;
  /** Optional link target for the trigger. */
  href?: string;
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left" | "start" | "end";
  openDelay?: number;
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
