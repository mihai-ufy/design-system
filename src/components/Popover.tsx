import { Popover as KPopover } from "@kobalte/core/popover";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { RtlLocale } from "./rtlLocale";
import { resolvePlacement, useOverlayDir } from "./overlayDir";

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that toggles the popover (rendered inside a button). */
  trigger: JSX.Element;
  /** Optional heading; also names the popover for assistive tech. */
  title?: JSX.Element;
  children?: JSX.Element;
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right" | "left" | "start" | "end";
  /** Class for the trigger button. */
  triggerClass?: string;
  /** Show a small arrow pointing at the trigger. */
  arrow?: boolean;
  /** Class for the popover panel. */
  class?: string;
}

/** Click-triggered floating panel with arbitrary content, built on Kobalte's Popover. */
export function Popover(props: PopoverProps) {
  const dir = useOverlayDir();
  return (
    <RtlLocale><KPopover open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange} placement={resolvePlacement(props.placement ?? "bottom-start", dir()) as never} gutter={6}>
      <KPopover.Trigger class={props.triggerClass ?? "ds-popover__trigger"}>{props.trigger}</KPopover.Trigger>
      <KPopover.Portal>
        <KPopover.Content class={["ds-popover", props.class]} dir={dir()}>
          {props.arrow && <KPopover.Arrow class="ds-popover__arrow" />}
          {props.title && <KPopover.Title class="ds-popover__title">{props.title}</KPopover.Title>}
          <div class="ds-popover__body">{props.children}</div>
          <KPopover.CloseButton class="ds-popover__close" aria-label="Close"><Icon name="x" fallback={x} size="sm" /></KPopover.CloseButton>
        </KPopover.Content>
      </KPopover.Portal>
    </KPopover></RtlLocale>
  );
}
