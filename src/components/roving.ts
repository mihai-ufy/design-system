/**
 * Arrow-key focus movement shared by Tabs, ToggleGroup, NavigationMenu, Suggestions and the accordion triggers
 * (Accordion, CollapseGroup).
 * The caller owns the item list and, for roving tabindex, which item is the tab stop; this only maps a key to the
 * item to focus. Arrows wrap around; Home/End jump to the ends. In horizontal lists Left/Right follow the visual
 * order, so they swap in RTL.
 */
export interface RovingOptions {
  orientation?: "horizontal" | "vertical";
  /** Right-to-left layout (horizontal lists only). */
  rtl?: boolean;
}

/** Index to move to from `current` for `key`, or `undefined` when the key is not a navigation key. */
export function rovingIndex(key: string, current: number, count: number, opts: RovingOptions = {}): number | undefined {
  if (count === 0) return undefined;
  const vertical = opts.orientation === "vertical";
  const next = vertical ? "ArrowDown" : opts.rtl ? "ArrowLeft" : "ArrowRight";
  const prev = vertical ? "ArrowUp" : opts.rtl ? "ArrowRight" : "ArrowLeft";
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === next) return current < 0 ? 0 : (current + 1) % count;
  if (key === prev) return current < 0 ? count - 1 : (current - 1 + count) % count;
  return undefined;
}

/**
 * Handles a keydown on one of `items`: focuses the target item, prevents the default (page scroll) and returns it.
 * Returns `undefined` (and leaves the event alone) for other keys or modified keys.
 */
export function rovingKeydown(e: KeyboardEvent, items: HTMLElement[], opts: RovingOptions = {}): HTMLElement | undefined {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return undefined;
  const i = rovingIndex(e.key, items.indexOf(e.target as HTMLElement), items.length, opts);
  if (i === undefined) return undefined;
  e.preventDefault();
  items[i].focus();
  return items[i];
}

/** Items that can take focus: not `disabled` (an `aria-disabled` item stays focusable, as WAI-ARIA expects). */
export const focusable = (els: Iterable<Element>) =>
  [...els].filter((el): el is HTMLElement => el instanceof HTMLElement && !(el as HTMLButtonElement).disabled);

/** Whether `el` lays out right-to-left: the nearest `dir` attribute, else the computed `direction`. */
export function isRtlElement(el: Element): boolean {
  const dir = el.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
  if (dir === "rtl" || dir === "ltr") return dir === "rtl";
  return getComputedStyle(el).direction === "rtl";
}
