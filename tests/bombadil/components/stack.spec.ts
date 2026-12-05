import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/stack", { widths: [1280, 390] });

const stacks = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-stack")].map((e) => {
    const c = getComputedStyle(e);
    return {
      display: c.display, dir: c.flexDirection,
      row: e.classList.contains("ds-stack--row"), col: e.classList.contains("ds-stack--column"),
      cls: e.className,
    };
  }));
export const stack_is_flex_with_matching_direction = always(() =>
  stacks.current.every((x) => x.display === "flex" && (x.row ? x.dir.startsWith("row") : x.col ? x.dir === "column" : false)));
export const stack_class_clean = always(() => stacks.current.every((x) => !/undefined|\s{2,}|\s$/.test(x.cls)));
