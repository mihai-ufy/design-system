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
      align: c.alignItems, justify: c.justifyContent,
      gap: e.style.getPropertyValue("--ds-stack-gap"),
      cls: e.className,
    };
  }));
export const stack_is_flex_with_matching_direction = always(() =>
  stacks.current.every((x) => x.display === "flex" && x.row !== x.col && x.dir === (x.row ? "row" : "column")));
export const stack_class_clean = always(() => stacks.current.every((x) => !/undefined|\s{2,}|\s$/.test(x.cls)));
// Only known enum classes and gap steps 1…6 may land: a degenerate prop must read as its default, never an unstyled class.
export const stack_props_known = always(() => stacks.current.every((x) =>
  ["flex-start", "flow-start", "center", "flex-end", "flow-end", "stretch"].includes(x.align) &&
  ["flex-start", "flow-start", "center", "flex-end", "flow-end", "space-between"].includes(x.justify) &&
  /^var\(--ds-space-[1-6]\)$/.test(x.gap)));

const children = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-stack > *")].map((e) => {
    const c = getComputedStyle(e);
    return { minWidth: c.minWidth, maxWidth: c.maxWidth, overflowWrap: c.overflowWrap };
  }));
// Children give up width and break long words, so a long word cannot push the stack past a narrow host.
export const stack_children_shrink = always(() =>
  children.current.every((x) => x.minWidth === "0px" && x.maxWidth === "100%" && x.overflowWrap === "anywhere"));
