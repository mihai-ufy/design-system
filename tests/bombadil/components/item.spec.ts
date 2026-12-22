import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/item", { widths: [1280, 390] });
const items = extract((s: State) => [...s.document.querySelectorAll(".ds-item")].map((i) => ({
  tag: i.tagName, disabled: i.hasAttribute("data-disabled"), href: i.getAttribute("href"), ariaDisabled: i.getAttribute("aria-disabled"), btnDisabled: (i as HTMLButtonElement).disabled,
  inList: !!i.parentElement?.matches("[role=list]"), role: i.getAttribute("role"),
  variant: i.getAttribute("data-variant"), size: i.getAttribute("data-size"),
  fits: i.scrollWidth <= i.clientWidth + 1,
})));
export const disabled_items_not_links = always(() => items.current.every((i) => !i.disabled || (i.tag !== "A" && (i.ariaDisabled === "true" || i.btnDisabled))));
export const links_have_href = always(() => items.current.every((i) => i.tag !== "A" || !!i.href));
export const list_children_are_listitems = always(() => items.current.every((i) => !i.inList || i.tag !== "DIV" || i.role === "listitem"));

// Only variants/sizes with a stylesheet may draw, and a long word must break inside the item, not spill past it.
export const known_variant_and_size = always(() => items.current.every((i) => ["default", "outline", "muted"].includes(i.variant ?? "") && ["default", "sm"].includes(i.size ?? "")));
export const items_fit_inside_themselves = always(() => items.current.every((i) => i.fits));
