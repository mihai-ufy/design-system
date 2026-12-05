import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/skeleton", { widths: [1280, 390] });

const sk = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-skeleton")].map((e) => ({
    hidden: e.getAttribute("aria-hidden"), text: (e.textContent ?? "").length,
    focusable: (e as HTMLElement).tabIndex >= 0,
  })));
export const skeleton_is_decorative = always(() =>
  sk.current.every((x) => x.hidden === "true" && x.text === 0 && !x.focusable));
