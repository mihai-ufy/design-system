import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/attachment", { widths: [1280, 390] });
const chips = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment")].map((c) => ({
  label: (c.getAttribute("aria-label") ?? "").trim(), name: (c.querySelector(".ds-attachment__name")?.textContent ?? "").trim(),
  removeLabel: c.querySelector(".ds-attachment__remove")?.getAttribute("aria-label") ?? null,
  removeType: c.querySelector(".ds-attachment__remove")?.getAttribute("type") ?? null,
})));
export const chip_is_labelled = always(() => chips.current.every((c) => c.label.length > 0));
// No demo here sets removeLabel, so every remove button says "Remove <name>".
export const remove_button_names_its_file = always(() => chips.current.every((c) => c.removeLabel === null || (c.removeLabel.includes(c.name) && c.removeType === "button")));
const variants = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment")].map((c) => ({
  known: ["chip", "card"].filter((v) => c.classList.contains(`ds-attachment--${v}`)).length,
  matches: c.getAttribute("data-variant") === [...c.classList].find((x) => x.startsWith("ds-attachment--"))?.slice("ds-attachment--".length),
})));
export const attachment_uses_a_known_variant = always(() => variants.current.every((v) => v.known === 1 && v.matches));
const hosts = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment")].map((c) => ({ sw: c.scrollWidth, cw: c.clientWidth })));
export const attachment_fits_its_host = always(() => hosts.current.every((h) => h.sw <= h.cw + 1));
const removes = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment__remove")].map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height }; }));
export const remove_button_is_24px = always(() => removes.current.every((b) => b.w >= 24 && b.h >= 24));
const cards = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment--card")].map((c) => c.getBoundingClientRect().width));
export const card_never_exceeds_120px = always(() => cards.current.every((w) => w <= 121));
const srcs = extract((s: State) => [...s.document.querySelectorAll(".ds-attachment__img")].map((i) => i.getAttribute("src") ?? ""));
export const thumbnail_src_is_not_scriptable = always(() => srcs.current.every((src) => !/^\s*(javascript|vbscript):/i.test(src) && !/^data:(?!image\/)/i.test(src)));
