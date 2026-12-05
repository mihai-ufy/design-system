import { createEffect, createMemo, createSignal, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Modal.css";
import "./Menu.css";
import "./CommandMenu.css";
import { createDialog, DialogContent, DialogOverlay, DialogPortal } from "./dialog";
import { useOverlayDir } from "./overlayDir";

export interface CommandItem {
  id: string;
  label: string;
  /** Section heading; items with the same group are listed together. */
  group?: string;
  shortcut?: string;
  icon?: JSX.Element;
  /** Extra search terms. */
  keywords?: string;
  onSelect?: () => void;
}

export interface CommandMenuProps {
  items: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  /** Open with Cmd/Ctrl+K (default true). */
  hotkey?: boolean;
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
