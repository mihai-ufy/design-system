import { Popover as KPopover } from "@kobalte/core/popover";
import { createSignal, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Popover.css";
import "./ContextCard.css";
import { RtlLocale } from "./rtlLocale";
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
 * Built on Kobalte's Popover (anchored, non-modal) with its own hover/focus timers: Kobalte's HoverCard creates
 * listeners inside an effect callback, which Solid 2 rejects (PRIMITIVE_IN_EFFECT_CALLBACK) and halts the page.
 */
export function ContextCard(props: ContextCardProps) {
  const dir = useOverlayDir();
  const [open, setOpen] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clear = () => { clearTimeout(timer); timer = undefined; };
  const schedule = (next: boolean) => {
    clear();
    const delay = next ? props.openDelay ?? 300 : props.closeDelay ?? 200;
    if (open() === next) return;
    timer = setTimeout(() => setOpen(next), delay);
  };
  const close = () => { clear(); setOpen(false); };
  onCleanup(clear);
  return (
    <RtlLocale><KPopover open={open()} onOpenChange={(o) => { if (!o) close(); }} modal={false}
      placement={resolvePlacement(props.placement ?? "bottom-start", dir()) as never} gutter={6}>
      <KPopover.Anchor as="a" class="ds-contextcard__trigger" href={props.href}
        onPointerEnter={(e: PointerEvent) => { if (e.pointerType !== "touch") schedule(true); }}
        onPointerLeave={() => schedule(false)}
        onFocus={() => schedule(true)}
        onBlur={() => schedule(false)}
        onKeyDown={(e: KeyboardEvent) => { if (e.key === "Escape" && open()) { e.preventDefault(); close(); } }}
      >{props.children}</KPopover.Anchor>
      <KPopover.Portal>
        <KPopover.Content class="ds-popover ds-contextcard" dir={dir()}
          onOpenAutoFocus={(e: Event) => e.preventDefault()} onCloseAutoFocus={(e: Event) => e.preventDefault()}
          onPointerEnter={() => schedule(true)} onPointerLeave={() => schedule(false)}
        >{props.content}</KPopover.Content>
      </KPopover.Portal>
    </KPopover></RtlLocale>
  );
}
