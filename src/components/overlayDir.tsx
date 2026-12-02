import { I18nProvider } from "@kobalte/core/i18n";
import type { JSX } from "@solidjs/web";
import { useDirection, type Direction } from "./Direction";

/**
 * Direction for portaled overlays. Uses the DirectionProvider context, falling back to the
 * document's `dir` when no provider sets rtl (portals render outside the provider's DOM).
 */
export function useOverlayDir(): () => Direction {
  const ctx = useDirection();
  return () => (ctx() === "rtl" || (typeof document !== "undefined" && document.documentElement.dir === "rtl") ? "rtl" : "ltr");
}

/** Tells Kobalte primitives (submenu placement, arrow keys, popper alignment) to use RTL when needed. */
export function RtlLocale(props: { children?: JSX.Element }) {
  const dir = useOverlayDir();
  return <I18nProvider locale={dir() === "rtl" ? "ar" : undefined}>{props.children}</I18nProvider>;
}

export type LogicalPlacement =
  | "top" | "bottom" | "start" | "end" | "left" | "right"
  | `${"top" | "bottom" | "start" | "end" | "left" | "right"}-${"start" | "end"}`;

/** Maps logical `start`/`end` sides to physical left/right for the given direction. */
export function resolvePlacement<T extends string>(p: T, dir: Direction): string {
  const [side, align] = p.split("-");
  const s = side === "start" ? (dir === "rtl" ? "right" : "left") : side === "end" ? (dir === "rtl" ? "left" : "right") : side;
  return align ? `${s}-${align}` : s;
}

/** Whether `el` lays out right-to-left (for mirroring arrow keys and drag deltas). */
export const isRtl = (el: Element) => getComputedStyle(el).direction === "rtl";
