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
  /** Commands in display order; typing filters them by label and keywords (case-insensitive). */
  items: CommandItem[];
  /** Open state; setting it makes the menu controlled. */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called with the new state on Cmd/Ctrl+K, Escape, a press outside or running a command, also when controlled. */
  onOpenChange?: (open: boolean) => void;
  /** Default "Type a command or search...". */
  placeholder?: string;
  /** Toggle with Cmd/Ctrl+K anywhere on the page (default true). Read once, when the menu is created. */
  hotkey?: boolean;
  /** Shown when nothing matches. Default "No results found.". */
  emptyText?: string;
}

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

  const results = createMemo(() => {
    const q = query().trim().toLowerCase();
    return props.items.filter((i) => !q || `${i.label} ${i.keywords ?? ""}`.toLowerCase().includes(q));
  });
  let list: HTMLDivElement | undefined;
  // Focus stays in the input, so the browser does not scroll the list to the active option by itself.
  createEffect(() => (open() ? active() : -1), (i) => {
    if (i >= 0) list?.querySelectorAll("[role=option]")[i]?.scrollIntoView({ block: "nearest" });
  });
  const run = (i?: CommandItem) => { if (!i) return; setOpen(false); i.onSelect?.(); };
  const onKeyDown = (e: KeyboardEvent) => {
    const n = results().length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (n) setActive((active() + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") { e.preventDefault(); run(results()[active()]); }
  };

  return (
    <DialogPortal dialog={d}>
      <DialogOverlay dialog={d} class="ds-modal__overlay" />
      <div class="ds-modal__positioner ds-cmd__positioner" dir={dir()}>
        <DialogContent dialog={d} class="ds-cmd" aria-label="Command menu">
          <input
            class="ds-cmd__input" role="combobox" aria-label="Search commands" aria-expanded="true" aria-controls="ds-cmd-list" aria-autocomplete="list"
            aria-activedescendant={results()[active()] ? `ds-cmd-${results()[active()].id}` : undefined}
            placeholder={props.placeholder ?? "Type a command or search..."} value={query()}
            onInput={(e) => { setQuery(e.currentTarget.value); setActive(0); }} onKeyDown={onKeyDown}
          />
          <div ref={list} class="ds-cmd__list" id="ds-cmd-list" role="listbox">
            {results().map((item, idx) => (
              <>
                <Show when={item.group && item.group !== results()[idx - 1]?.group}>
                  <div class="ds-menu__group-label" role="presentation">{item.group}</div>
                </Show>
                <div
                  id={`ds-cmd-${item.id}`} role="option" aria-selected={idx === active() ? "true" : "false"} class="ds-menu__item ds-cmd__item"
                  data-active={idx === active() ? "" : undefined}
                  onPointerMove={() => setActive(idx)} onClick={() => run(item)}
                >
                  <Show when={item.icon}><span class="ds-menu__icon" aria-hidden="true">{item.icon}</span></Show>
                  <span class="ds-menu__label">{item.label}</span>
                  <Show when={item.shortcut}><kbd class="ds-menu__shortcut">{item.shortcut}</kbd></Show>
                </div>
              </>
            ))}
            <Show when={!results().length}><div class="ds-cmd__empty" role="status">{props.emptyText ?? "No results found."}</div></Show>
          </div>
        </DialogContent>
      </div>
    </DialogPortal>
  );
}
