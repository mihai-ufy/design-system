import "./NavigationMenu.css";
import { For, Show, createMemo, createSignal, createUniqueId, onCleanup, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";
import { isRtl, rovingIndex } from "./roving";

export interface NavigationMenuItem {
  /** Unique key for the item; the first item with a given value wins. */
  value: string;
  label: JSX.Element;
  /** Plain link item when set and no usable `content`. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href drops the item. */
  href?: string;
  /** Panel content; turns the item into a disclosure trigger. A blank one draws no panel, so the item falls back to its `href`. */
  content?: JSX.Element;
  disabled?: boolean;
  /** Marks the link as the current page (aria-current="page"). */
  active?: boolean;
}

export interface NavigationMenuProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "children"> {
  items: NavigationMenuItem[];
  /** Accessible name of the nav landmark. A blank or non-string value reads as "Main". */
  "aria-label"?: string;
}

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped. Tabs and newlines are stripped and leading C0
 * controls/spaces ignored first, as the URL parser does, so `java\tscript:` does not slip past. As in Button.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Card. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/**
 * Cleans `items` so a degenerate list can never crash render, draw an unnamed or duplicate control, strand
 * arrow-key focus on a dead link, or run a dangerous href: non-arrays read as none, non-object entries,
 * items with a blank or non-string value, a blank label, or neither usable content nor a safe `href` drop
 * out, the first item wins on a duplicate value, and only boolean `true` disables or marks active.
 */
export function cleanNavigationMenuItems(items: unknown): NavigationMenuItem[] {
  if (!Array.isArray(items)) return [];
  const out: NavigationMenuItem[] = [];
  const seen = new Set<string>();
  for (const entry of items) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    if (typeof item.value !== "string" || !item.value.trim() || seen.has(item.value)) continue;
    if (!hasContent(item.label)) continue;
    const isTrigger = hasContent(item.content);
    const href = isTrigger ? undefined : safeHref(item.href);
    if (!isTrigger && href === undefined) continue;
    seen.add(item.value);
    out.push({
      value: item.value,
      label: item.label as JSX.Element,
      ...(isTrigger ? { content: item.content as JSX.Element } : { href }),
      ...(item.disabled === true ? { disabled: true } : {}),
      ...(item.active === true ? { active: true } : {}),
    });
  }
  return out;
}

/** Site navigation: links plus triggers that disclose a content panel (disclosure pattern). */
export function NavigationMenu(props: NavigationMenuProps) {
  const rest = omit(props, "items", "class", "aria-label");
  const uid = createUniqueId();
  const [open, setOpen] = createSignal<string | null>(null);
  const [alignEnd, setAlignEnd] = createSignal(false);
  let root!: HTMLElement;
  const clean = createMemo(() => cleanNavigationMenuItems(props.items));

  const onDocDown = (e: Event) => { if (!root.contains(e.target as Node)) setOpen(null); };
  document.addEventListener("pointerdown", onDocDown);
  /** Anchor the panel to the inline-end when a start-anchored panel would run past the viewport edge. */
  const alignsEnd = (trigger: HTMLElement) => {
    const r = trigger.getBoundingClientRect();
    return isRtl(root) ? r.right - 240 < 16 : r.left + 240 > window.innerWidth - 16;
  };
  // Alignment is measured when a panel opens; a resize while it stays open can push it past the edge.
  const onResize = () => {
    const id = open();
    if (id === null) return;
    const trigger = [...root.querySelectorAll<HTMLElement>(".ds-navigation-menu__trigger")].find((el) => el.getAttribute("data-value") === id);
    if (trigger) setAlignEnd(alignsEnd(trigger));
  };
  window.addEventListener("resize", onResize);
  onCleanup(() => { document.removeEventListener("pointerdown", onDocDown); window.removeEventListener("resize", onResize); });

  const onKeyDown = (e: KeyboardEvent) => {
    const id = open();
    if (e.key === "Escape" && id !== null) {
      setOpen(null);
      // Match by attribute value, not a selector built from it: a value with quotes or brackets is not a selector.
      [...root.querySelectorAll<HTMLElement>("[data-value]")].find((el) => el.getAttribute("data-value") === id)?.focus();
      return;
    }
    const target = e.target as HTMLElement;
    if (!target.matches(".ds-navigation-menu__trigger, .ds-navigation-menu__link") || target.closest(".ds-navigation-menu__panel")) return;
    // Enabled top-level triggers and links (not those inside an open panel).
    const top = Array.from(root.querySelectorAll<HTMLElement>(".ds-navigation-menu__trigger:not(:disabled), .ds-navigation-menu__link:not([aria-disabled='true'])"))
      .filter((c) => !c.closest(".ds-navigation-menu__panel"));
    const i = rovingIndex(e.key, top.indexOf(target), top.length, { rtl: isRtl(root) });
    if (i !== undefined) { e.preventDefault(); top[i].focus(); }
  };

  const openPanel = (value: string, trigger: HTMLElement) => {
    if (open() === value) { setOpen(null); return; }
    setAlignEnd(alignsEnd(trigger));
    setOpen(value);
  };

  return (
    <Show when={clean().length > 0}>
      <nav
        {...rest}
        ref={root}
        aria-label={typeof props["aria-label"] === "string" && props["aria-label"].trim() ? props["aria-label"] : "Main"}
        class={["ds-navigation-menu", props.class]}
        onKeyDown={onKeyDown}
      >
        <ul class="ds-navigation-menu__list">
          <For each={clean()}>{(item) => {
            const isOpen = () => open() === item.value;
            return (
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
                    aria-expanded={isOpen() ? "true" : "false"}
                    aria-controls={`${uid}-${item.value}`}
                    data-state={isOpen() ? "open" : "closed"}
                    onClick={(e) => openPanel(item.value, e.currentTarget)}
                  >
                    {item.label}
                    <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-navigation-menu__chevron" />
                  </button>
                  <div
                    id={`${uid}-${item.value}`}
                    class="ds-navigation-menu__panel"
                    data-align={alignEnd() ? "end" : "start"}
                    hidden={!isOpen()}
                    data-state={isOpen() ? "open" : "closed"}
                  >{item.content}</div>
                </Show>
              </li>
            );
          }}</For>
        </ul>
      </nav>
    </Show>
  );
}
