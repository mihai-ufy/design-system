import { HoverCard } from "@kobalte/core/hover-card";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import "./ContextCard.css";

export interface ContextCardProps {
  /** Element that reveals the card on hover or focus (rendered as a link-like anchor). */
  children: JSX.Element;
  /** Card content. */
  content: JSX.Element;
  /** Optional link target for the trigger. */
  href?: string;
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left";
  openDelay?: number;
  closeDelay?: number;
}

/** Hover/focus preview card, built on Kobalte's HoverCard. Supplementary only; never put essential actions inside. */
export function ContextCard(props: ContextCardProps) {
  return (
    <HoverCard placement={props.placement ?? "bottom-start"} gutter={6} openDelay={props.openDelay ?? 300} closeDelay={props.closeDelay ?? 200}>
      <HoverCard.Trigger class="ds-contextcard__trigger" href={props.href}>{props.children}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content class="ds-popover ds-contextcard">{props.content}</HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard>
  );
}
