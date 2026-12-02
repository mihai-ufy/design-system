/**
 * `onOpenAutoFocus` for every Kobalte menu content (DropdownMenu, ContextMenu). Kobalte focuses the first
 * item (keyboard open) or the menu (pointer open) itself; without this, the focus trap's own initial focus
 * lands a frame later and pulls focus off the highlighted item, so Enter selects nothing.
 * Kept in its own module (no CSS imports) so any menu can use it without pulling in another component's styles.
 */
export const keepMenuAutoFocus = (e: Event) => e.preventDefault();
