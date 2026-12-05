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
