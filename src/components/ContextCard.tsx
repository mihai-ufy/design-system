import { HoverCard } from "@kobalte/core/hover-card";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import "./ContextCard.css";
import { RtlLocale, resolvePlacement, useOverlayDir } from "./overlayDir";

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

/** Hover/focus preview card, built on Kobalte's HoverCard. Supplementary only; never put essential actions inside. */
export function ContextCard(props: ContextCardProps) {
  const dir = useOverlayDir();
  return (
    <RtlLocale><HoverCard placement={resolvePlacement(props.placement ?? "bottom-start", dir()) as never} gutter={6} openDelay={props.openDelay ?? 300} closeDelay={props.closeDelay ?? 200}>
      <HoverCard.Trigger class="ds-contextcard__trigger" href={props.href}>{props.children}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content class="ds-popover ds-contextcard" dir={dir()}>{props.content}</HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard></RtlLocale>
  );
}
