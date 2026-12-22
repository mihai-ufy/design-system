import { createEffect, createMemo, createSignal, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Menu.css";
import "./CommandMenu.css";
import { createDialog, DialogContent, DialogOverlay, DialogPortal } from "./dialog";
import { useOverlayDir } from "./overlayDir";

export interface CommandItem {
  /** Unique among the items; the option's element id is `ds-cmd-<id>`. */
  id: string;
  /** Option text; searched. */
  label: string;
  /**
   * Section heading, shown above each run of consecutive items with the same group. Items are not reordered, so keep
   * a group's items together.
   */
  group?: string;
  /** Hint shown on the right; display only, the menu does not bind it. */
  shortcut?: string;
  /** Leading icon, hidden from screen readers. */
  icon?: JSX.Element;
  /** Extra search terms, matched like the label. */
  keywords?: string;
  /** Runs on Enter or a click, after the menu has closed. */
  onSelect?: () => void;
}

export interface CommandMenuProps {
  /** Commands in display order; typing filters them by label and keywords (case-insensitive). Entries without a usable id or a non-blank label, and duplicate ids (first wins), draw nothing; a non-array reads as no commands. */
  items: CommandItem[];
  /** Open state; setting it makes the menu controlled. */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called with the new state on Cmd/Ctrl+K, Escape, a press outside or running a command, also when controlled. */
  onOpenChange?: (open: boolean) => void;
  /** Default "Type a command or search..."; a blank or non-string one reads as the default. */
  placeholder?: string;
  /** Toggle with Cmd/Ctrl+K anywhere on the page (default true). Read once, when the menu is created. */
  hotkey?: boolean;
  /** Shown when nothing matches. Default "No results found."; a blank or non-string one reads as the default. */
  emptyText?: string;
}

/**
 * Usable items only: a non-array reads as no items; entries that are not objects, or without a non-blank string
 * (or finite-number) id or a non-blank string label, drop out, duplicates keep their first (a repeated id would
 * draw the same option id twice, and aria-activedescendant could not tell them apart), and only non-blank strings
 * count as group, shortcut or keywords, and only a function counts as onSelect.
 */
function cleanItems(raw: unknown): CommandItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: CommandItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const r = entry as Record<string, unknown>;
    const id = typeof r.id === "string" && r.id.trim() ? r.id.trim() : typeof r.id === "number" && Number.isFinite(r.id) ? String(r.id) : undefined;
    if (id === undefined || seen.has(id) || typeof r.label !== "string" || !r.label.trim()) continue;
    seen.add(id);
    const group = typeof r.group === "string" && r.group.trim() ? r.group : undefined;
    const shortcut = typeof r.shortcut === "string" && r.shortcut.trim() ? r.shortcut : undefined;
    const keywords = typeof r.keywords === "string" && r.keywords.trim() ? r.keywords : undefined;
    out.push({ id, label: r.label, ...(group ? { group } : {}), ...(shortcut ? { shortcut } : {}), ...(keywords ? { keywords } : {}),
      icon: r.icon as CommandItem["icon"], onSelect: typeof r.onSelect === "function" ? r.onSelect as () => void : undefined });
  }
  return out;
}

/** A string with something in it, as given; anything else (blank, non-string) reads as none. */
const usableText = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/** Searchable command palette. Type to filter, arrows to move, Enter to run, Esc to close. */
export function CommandMenu(props: CommandMenuProps) {
  const dir = useOverlayDir();
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  const d = createDialog({
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (v) => { setQuery(""); setActive(0); props.onOpenChange?.(v); },
  });
  const { open, setOpen } = d;

  if (props.hotkey !== false) {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(!open()); }
    };
    document.addEventListener("keydown", onKey);
    onCleanup(() => document.removeEventListener("keydown", onKey));
  }

  const clean = createMemo(() => cleanItems(props.items));
  const placeholderText = () => usableText(props.placeholder) ?? "Type a command or search...";
  const emptyText = () => usableText(props.emptyText) ?? "No results found.";
  const results = createMemo(() => {
    const q = query().trim().toLowerCase();
    return clean().filter((i) => !q || `${i.label} ${i.keywords ?? ""}`.toLowerCase().includes(q));
  });
  // A list that shrinks under the active index (an item removed while open) stays on the last drawn item.
  const activeIdx = () => { const n = results().length; return n ? Math.min(active(), n - 1) : 0; };
  let list: HTMLDivElement | undefined;
  // Focus stays in the input, so the browser does not scroll the list to the active option by itself.
  createEffect(() => (open() ? activeIdx() : -1), (i) => {
    if (i >= 0) list?.querySelectorAll("[role=option]")[i]?.scrollIntoView({ block: "nearest" });
  });
  const run = (i?: CommandItem) => { if (!i) return; setOpen(false); if (typeof i.onSelect === "function") i.onSelect(); };
  const onKeyDown = (e: KeyboardEvent) => {
    const n = results().length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (n) setActive((activeIdx() + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") { e.preventDefault(); run(results()[activeIdx()]); }
  };

  return (
    <DialogPortal dialog={d}>
      <DialogOverlay dialog={d} class="ds-modal__overlay" />
      <div class="ds-modal__positioner ds-cmd__positioner" dir={dir()}>
        <DialogContent dialog={d} class="ds-cmd" aria-label="Command menu">
          <input
            class="ds-cmd__input" role="combobox" aria-label="Search commands" aria-expanded="true" aria-controls="ds-cmd-list" aria-autocomplete="list"
            aria-activedescendant={results()[activeIdx()] ? `ds-cmd-${results()[activeIdx()].id}` : undefined}
            placeholder={placeholderText()} value={query()}
            onInput={(e) => { setQuery(e.currentTarget.value); setActive(0); }} onKeyDown={onKeyDown}
          />
          <div ref={list} class="ds-cmd__list" id="ds-cmd-list" role="listbox">
            {results().map((item, idx) => (
              <>
                <Show when={item.group && item.group !== results()[idx - 1]?.group}>
                  <div class="ds-menu__group-label" role="presentation">{item.group}</div>
                </Show>
                <div
                  id={`ds-cmd-${item.id}`} role="option" aria-selected={idx === activeIdx() ? "true" : "false"} class="ds-menu__item ds-cmd__item"
                  data-active={idx === activeIdx() ? "" : undefined}
                  onPointerMove={() => setActive(idx)} onClick={() => run(item)}
                >
                  <Show when={item.icon}><span class="ds-menu__icon" aria-hidden="true">{item.icon}</span></Show>
                  <span class="ds-menu__label">{item.label}</span>
                  <Show when={item.shortcut}><kbd class="ds-menu__shortcut">{item.shortcut}</kbd></Show>
                </div>
              </>
            ))}
            <Show when={!results().length}><div class="ds-cmd__empty" role="status">{emptyText()}</div></Show>
          </div>
        </DialogContent>
      </div>
    </DialogPortal>
  );
}
