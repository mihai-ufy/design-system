/**
 * `onOpenAutoFocus` for every Kobalte menu content (DropdownMenu, ContextMenu). Kobalte focuses the first
 * item (keyboard open) or the menu (pointer open) itself; without this, the focus trap's own initial focus
 * lands a frame later and pulls focus off the highlighted item, so Enter selects nothing.
 * Kept in its own module (no CSS imports) so any menu can use it without pulling in another component's styles.
 */
export const keepMenuAutoFocus = (e: Event) => e.preventDefault();

/**
 * `onCloseAutoFocus` for every Kobalte menu content. The menu gives focus back to its trigger a couple of frames
 * after it closes. When the selected item has already moved focus somewhere else (typically into a dialog it
 * opened), that would pull focus out of the dialog, so focus stays where it is.
 *
 * ContextMenu honours `preventDefault()`. DropdownMenu does not: it focuses its trigger right after this handler
 * whatever happens, so the trigger (the element the menu is labelled by) skips that one `focus()` call.
 */
export function keepMovedFocus(e: Event) {
  const menu = e.currentTarget as HTMLElement | null;
  const active = document.activeElement as HTMLElement | null;
  const triggerId = menu?.getAttribute("aria-labelledby");
  const trigger = triggerId ? document.getElementById(triggerId) : null;
  if (!active || active === document.body || active === trigger || menu?.contains(active)) return;
  e.preventDefault();
  if (!trigger) return;
  trigger.focus = () => {};
  queueMicrotask(() => { delete (trigger as { focus?: unknown }).focus; });
}
