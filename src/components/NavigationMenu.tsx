import "./NavigationMenu.css";
import { For, Show, createSignal, createUniqueId, onCleanup, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface NavigationMenuItem {
  /** Unique key for the item. */
  value: string;
  label: JSX.Element;
  /** Plain link item when set and no `content`. */
  href?: string;
  /** Panel content; turns the item into a disclosure trigger. */
  content?: JSX.Element;
  disabled?: boolean;
  /** Marks the link as the current page (aria-current="page"). */
  active?: boolean;
}

export interface NavigationMenuProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "children"> {
  items: NavigationMenuItem[];
  /** Accessible name of the nav landmark. */
  "aria-label"?: string;
}

/** Site navigation: links plus triggers that disclose a content panel (disclosure pattern). */
export function NavigationMenu(props: NavigationMenuProps) {
  const rest = omit(props, "items", "class", "aria-label");
  const uid = createUniqueId();
  const [open, setOpen] = createSignal<string | null>(null);
  let root!: HTMLElement;

  const onDocDown = (e: Event) => { if (!root.contains(e.target as Node)) setOpen(null); };
  document.addEventListener("pointerdown", onDocDown);
  onCleanup(() => document.removeEventListener("pointerdown", onDocDown));

  const controls = () => Array.from(root.querySelectorAll<HTMLElement>(".ds-navigation-menu__trigger:not(:disabled), .ds-navigation-menu__link:not([aria-disabled='true'])"));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open() !== null) {
      const id = open();
      setOpen(null);
      root.querySelector<HTMLElement>(`[data-value="${id}"]`)?.focus();
      return;
    }
    const target = e.target as HTMLElement;
    if (!target.matches(".ds-navigation-menu__trigger, .ds-navigation-menu__link") || target.closest(".ds-navigation-menu__panel")) return;
    const top = controls().filter((c) => !c.closest(".ds-navigation-menu__panel"));
    const i = top.indexOf(target);
    let next: HTMLElement | undefined;
    const rtl = getComputedStyle(root).direction === "rtl";
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = top[(i + 1) % top.length];
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = top[(i - 1 + top.length) % top.length];
    else if (e.key === "Home") next = top[0];
    else if (e.key === "End") next = top[top.length - 1];
    if (next) { e.preventDefault(); next.focus(); }
  };

  return (
    <nav
      {...rest}
      ref={root}
      aria-label={props["aria-label"] ?? "Main"}
      class={`ds-navigation-menu ${props.class ?? ""}`.trim()}
      onKeyDown={onKeyDown}
    >
      <ul class="ds-navigation-menu__list">
        <For each={props.items}>{(item) => (
          <li class="ds-navigation-menu__item">
            <Show
              when={item.content !== undefined}
              fallback={
                <a
                  class="ds-navigation-menu__link"
                  href={item.disabled ? undefined : item.href}
                  data-value={item.value}
                  aria-current={item.active ? "page" : undefined}
                  aria-disabled={item.disabled ? "true" : undefined}
                  data-active={item.active ? "" : undefined}
                  onClick={() => setOpen(null)}
                >{item.label}</a>
              }
            >
              <button
                type="button"
                class="ds-navigation-menu__trigger"
                data-value={item.value}
                disabled={item.disabled}
                aria-expanded={open() === item.value ? "true" : "false"}
                aria-controls={`${uid}-${item.value}`}
                data-state={open() === item.value ? "open" : "closed"}
                onClick={() => setOpen(open() === item.value ? null : item.value)}
              >
                {item.label}
                <svg class="ds-navigation-menu__chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </button>
              <div
                id={`${uid}-${item.value}`}
                class="ds-navigation-menu__panel"
                hidden={open() !== item.value}
                data-state={open() === item.value ? "open" : "closed"}
              >{item.content}</div>
            </Show>
          </li>
        )}</For>
      </ul>
    </nav>
  );
}
