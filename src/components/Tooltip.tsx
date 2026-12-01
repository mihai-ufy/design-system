import { Tooltip as KTooltip } from "@kobalte/core/tooltip";
import type { JSX } from "@solidjs/web";
import "./Tooltip.css";

export interface TooltipProps {
  /** Tooltip content. */
  content: JSX.Element;
  /** The element that triggers the tooltip (should be focusable). */
  children: JSX.Element;
  placement?: "top" | "bottom" | "left" | "right";
  /** Delay before opening, in ms. */
  openDelay?: number;
  closeDelay?: number;
  /** Inverted (dark) style. */
  inverted?: boolean;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Styled wrapper around Kobalte's Tooltip. */
export function Tooltip(props: TooltipProps) {
  return (
    <KTooltip
      placement={props.placement ?? "top"}
      openDelay={props.openDelay ?? 300}
      closeDelay={props.closeDelay ?? 0}
      disabled={props.disabled}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
      gutter={6}
    >
      <KTooltip.Trigger as="span" class="ds-tooltip-trigger" style={{ display: "inline-flex" }}>
        {props.children}
      </KTooltip.Trigger>
      <KTooltip.Portal>
        <KTooltip.Content class={`ds-tooltip${props.inverted ? " ds-tooltip--inverted" : ""}`}>
          {props.content}
        </KTooltip.Content>
      </KTooltip.Portal>
    </KTooltip>
  );
}
