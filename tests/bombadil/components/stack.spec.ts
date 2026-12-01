import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/stack");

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
