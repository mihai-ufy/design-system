import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/text", { widths: [1280, 390] });
const texts = extract((s: State) => [...s.document.querySelectorAll(".ds-text")].map((e) => e.getAttribute("class") ?? ""));
const lineVars = extract((s: State) => [...s.document.querySelectorAll(".ds-text")].map((t) => t.style.getPropertyValue("--ds-text-lines")));
// A line count reaches the CSS only as a whole number >= 1 (degenerate lines clamp nothing).
export const text_lines_var_valid = always(() => lineVars.current.every((v) => v === "" || /^\d+$/.test(v)));

export const text_classes_clean = always(() => texts.current.every((c) => c === c.trim() && !c.includes("undefined")));

const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-text")].map((t) => {
  const rect = t.getBoundingClientRect();
  const parent = t.parentElement?.getBoundingClientRect();
  return !parent || (rect.left >= parent.left - 1 && rect.right <= parent.right + 1);
}));
// The long-words demo (a 200px container) must break or ellipsize inside it, not push past it.
// Eventually: a text can be mid-resize when the viewport width switches.
export const text_fits_its_parent = always(eventually(() => boxes.current.every(Boolean)).within(1, "seconds"));

// Only stylesheet-backed variants may appear, and only the elements the API lists: an unknown
// size/weight/color used to leak an unstyled ds-text--* class, and an unknown `as` rendered
// (or dropped) a different element. The docs page uses valid values, so this guards the invariant.
const known = new Set(["ds-text--xs", "ds-text--sm", "ds-text--md", "ds-text--lg", "ds-text--xl", "ds-text--size-inherit", "ds-text--regular", "ds-text--medium", "ds-text--semibold", "ds-text--weight-inherit", "ds-text--default", "ds-text--muted", "ds-text--primary", "ds-text--danger", "ds-text--success", "ds-text--warning", "ds-text--truncate", "ds-text--clamp", "ds-text--mono"]);
const variants = extract((s: State) => [...s.document.querySelectorAll(".ds-text")].map((t) => ({ tags: [...t.classList].filter((c) => c.startsWith("ds-text--")), tag: t.tagName })));
export const text_variants_known_and_tags_allowed = always(() => variants.current.every((v) => v.tags.every((c) => known.has(c)) && ["P", "SPAN", "DIV", "H1", "H2", "H3", "H4", "LABEL", "STRONG", "EM"].includes(v.tag)));
