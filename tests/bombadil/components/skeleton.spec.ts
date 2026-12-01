import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/skeleton");

const sk = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-skeleton")].map((e) => ({
    hidden: e.getAttribute("aria-hidden"), text: (e.textContent ?? "").length,
    focusable: (e as HTMLElement).tabIndex >= 0,
  })));
export const skeleton_is_decorative = always(() =>
  sk.current.every((x) => x.hidden === "true" && x.text === 0 && !x.focusable));
