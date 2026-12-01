import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/empty-state");

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-empty-state")].map((e) => ({
  title: e.querySelector(".ds-empty-state__title")?.textContent?.trim() ?? "",
  iconHidden: [...e.querySelectorAll(".ds-empty-state__icon")].every((i) => i.getAttribute("aria-hidden") === "true"),
  emptyAction: [...e.querySelectorAll(".ds-empty-state__action")].some((a) => !a.hasChildNodes()),
})));
export const has_title = always(() => items.current.every((e) => e.title.length > 0));
export const icon_decorative_and_action_filled = always(() => items.current.every((e) => e.iconHidden && !e.emptyAction));
