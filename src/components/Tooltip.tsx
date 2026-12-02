import { Tooltip as KTooltip } from "@kobalte/core/tooltip";
import type { JSX } from "@solidjs/web";
import "./Tooltip.css";
import { RtlLocale } from "./rtlLocale";
import { resolvePlacement, useOverlayDir } from "./overlayDir";

export interface TooltipProps {
  /** Tooltip content. */
  content: JSX.Element;
  /** The element that triggers the tooltip (should be focusable). */
  children: JSX.Element;
  placement?: "top" | "bottom" | "left" | "right" | "start" | "end";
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

/**
 * `focus`/`blur` don't bubble, so Kobalte's trigger handlers on this wrapper span never fire when the
 * focusable child inside it is focused. Re-dispatch them from the bubbling focusin/focusout events.
 */
function forwardFocus(type: "focus" | "blur") {
  return (e: FocusEvent) => {
    const el = e.currentTarget as HTMLElement;
    if (e.target === el) return;
    el.dispatchEvent(new FocusEvent(type, { relatedTarget: e.relatedTarget as Element | null }));
  };
}

/** Styled wrapper around Kobalte's Tooltip. */
export function Tooltip(props: TooltipProps) {
  const dir = useOverlayDir();
  return (
    <RtlLocale><KTooltip
      placement={resolvePlacement(props.placement ?? "top", dir()) as never}
      openDelay={props.openDelay ?? 300}
      closeDelay={props.closeDelay ?? 0}
      disabled={props.disabled}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
      gutter={6}
    >
      <KTooltip.Trigger as="span" class="ds-tooltip-trigger" style={{ display: "inline-flex" }} onFocusIn={forwardFocus("focus")} onFocusOut={forwardFocus("blur")}>
        {props.children}
      </KTooltip.Trigger>
      <KTooltip.Portal>
        <KTooltip.Content class={["ds-tooltip", props.inverted && "ds-tooltip--inverted"]} dir={dir()}>
          {props.content}
        </KTooltip.Content>
      </KTooltip.Portal>
    </KTooltip></RtlLocale>
  );
}
