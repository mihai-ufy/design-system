import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/empty-state", { widths: [1280, 390] });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-empty-state")].map((e) => ({
  title: e.querySelector(".ds-empty-state__title")?.textContent?.trim() ?? "",
  iconHidden: [...e.querySelectorAll(".ds-empty-state__icon")].every((i) => i.getAttribute("aria-hidden") === "true"),
  emptyAction: [...e.querySelectorAll(".ds-empty-state__action")].some((a) => !a.hasChildNodes()),
})));
export const has_title = always(() => items.current.every((e) => e.title.length > 0));
export const icon_decorative_and_action_filled = always(() => items.current.every((e) => e.iconHidden && !e.emptyAction));

// A long unbreakable word or action label must break inside the state, not spill past a narrow host: the
// docs page carries 200px and 120px states with both, at 1280px and 390px. Every direct child (the
// description spilled 20px past each side at 128px before its 40ch cap yielded to the 100% cap) must stay
// inside the state, and the icon box must stay square (a fixed 48px width capped at 100% drew an ellipse).
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-empty-state")].map((e) => {
  const r = e.getBoundingClientRect();
  const childrenInside = [...e.children].every((c) => {
    const q = c.getBoundingClientRect();
    return q.left >= r.left - 1 && q.right <= r.right + 1 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1;
  });
  const icon = e.querySelector(".ds-empty-state__icon")?.getBoundingClientRect();
  return { fits: e.scrollWidth <= e.clientWidth + 1, childrenInside, iconSquare: !icon || Math.abs(icon.width - icon.height) <= 1 };
}));
export const states_fit_inside_themselves = always(() => fits.current.every((f) => f.fits && f.childrenInside && f.iconSquare));
