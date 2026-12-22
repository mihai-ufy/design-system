import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/avatar", { widths: [1280, 390] });
const avs = extract((s: State) => [...s.document.querySelectorAll(".ds-avatar")].map((a) => ({
  role: a.getAttribute("role"),
  name: (a.getAttribute("aria-label") ?? "").length > 0,
  visible: !!a.querySelector(".ds-avatar__fallback") || !!a.querySelector("img"),
  w: a.getBoundingClientRect().width, h: a.getBoundingClientRect().height,
})));
export const avatars_are_named_images = always(() => avs.current.every((a) => a.role === "img" && a.name));
export const avatars_show_something = always(() => avs.current.every((a) => a.visible));
export const avatars_are_square_boxes = always(() => avs.current.every((a) => Math.abs(a.w - a.h) < 1));
const covered = extract((s: State) => {
  const out: string[] = [];
  for (const g of s.document.querySelectorAll(".ds-avatar-group")) {
    const kids = [...g.querySelectorAll(":scope > .ds-avatar")];
    for (let i = 0; i + 1 < kids.length; i++) {
      const fb = kids[i].querySelector(".ds-avatar__fallback");
      const next = kids[i + 1].getBoundingClientRect();
      if (!fb || !fb.textContent) continue;
      const r = ((): DOMRect => { const range = s.document.createRange(); range.selectNodeContents(fb); return range.getBoundingClientRect(); })();
      const hidden = Math.max(0, Math.min(r.right, next.right) - Math.max(r.left, next.left));
      if (hidden > 1) out.push(`${(fb.textContent ?? "").trim()} is covered ${Math.round(hidden)}px by the next avatar in its group`);
    }
  }
  return out;
});
export const group_initials_not_covered = always(() => covered.current.length === 0);

// Root classes are only ds-avatar tokens (a numeric class or an unknown size used to land a bare
// `123` / `ds-avatar--huge` class).
const roots = extract((s: State) => [...s.document.querySelectorAll(".ds-avatar")].map((a) => a.className));
export const avatar_roots_carry_only_ds_classes = always(() => roots.current.every((c) =>
  c.split(/\s+/).every((tok) => tok === "ds-avatar" || tok === "ds-avatar--square" || /^ds-avatar--(xs|sm|md|lg|xl)$/.test(tok))));
const initialsRects = extract((s: State) => [...s.document.querySelectorAll(".ds-avatar__initials")]
  .map((el) => (el as HTMLElement).getClientRects().length));
export const initials_stay_on_one_line = always(() => initialsRects.current.every((n) => n === 1));
