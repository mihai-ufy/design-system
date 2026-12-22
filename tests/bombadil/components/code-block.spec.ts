import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/code-block", { widths: [1280, 390] });
const blocks = extract((s: State) => [...s.document.querySelectorAll(".ds-codeblock")].map((b) => {
  const lines = [...b.querySelectorAll(".ds-codeblock__line")];
  const nums = lines.map((l) => l.getAttribute("data-line")).filter((n) => n !== null);
  const btn = b.querySelector("button");
  const br = btn?.getBoundingClientRect(), r = b.getBoundingClientRect();
  const title = b.querySelector(".ds-codeblock__title");
  // Where the code text itself starts on each numbered line: the ::before number is generated, so the first text
  // node is the code. A gutter too narrow for the largest number makes lines past it start ragged.
  // Only lines inside the capped pre's scroll viewport have a rect; a line scrolled away has none, and saying
  // nothing about it is right (scrolling brings the others into view for the next check).
  const codeX = lines.filter((l) => l.getAttribute("data-line") !== null).flatMap((l) => {
    const first = [...l.childNodes].find((n) => n.nodeType === 3);
    if (!first) return [];
    const range = s.document.createRange();
    range.selectNodeContents(first);
    const left = range.getClientRects()[0]?.left;
    return left === undefined ? [] : [Math.round(left)];
  });
  const pre = b.querySelector("pre");
  return {
    preHeight: pre ? Math.round(pre.getBoundingClientRect().height) : 0,
    // A degenerate maxHeight (0) collapses the pre to an empty scroll strip; the page must also stay inside its
    // viewport (a width: 100% block on a content-box root drew 2px past its host).
    docFits: s.document.documentElement.scrollWidth <= s.window.innerWidth + 1,
    lines: lines.length,
    numsOk: nums.length === 0 || (nums.length === lines.length && nums.every((n, i) => n === String(i + 1))),
    btnName: btn ? (btn.getAttribute("aria-label") ?? "") : "none",
    btnType: btn?.getAttribute("type") ?? "none",
    focusable: b.querySelector("pre")?.getAttribute("tabindex") === "0",
    btnInside: !br || (br.right <= r.right + 1 && br.left >= r.left - 1),
    btnHeight: br ? Math.round(br.height) : 0,
    titleFits: !title || title.scrollWidth <= title.clientWidth + 1,
    codeXAligned: codeX.length < 2 || Math.max(...codeX) - Math.min(...codeX) <= 1,
  };
}));
export const line_numbers_sequential = always(() => blocks.current.every((b) => b.numsOk));
export const copy_button_named = always(() => blocks.current.every((b) => ["Copy code", "Copied", "Copy failed"].includes(b.btnName)));
export const copy_button_not_submit = always(() => blocks.current.every((b) => b.btnType === "button"));
export const code_is_keyboard_scrollable = always(() => blocks.current.every((b) => b.focusable && b.lines > 0));
// The docs page carries an unbreakable filename and a 120-line numbered block at 1280px and 390px: the title must
// break inside the header instead of pushing the copy button past the block, and the copy button is a control.
export const header_keeps_the_copy_button_inside = always(() => blocks.current.every((b) => b.btnInside && b.titleFits && b.btnHeight >= 32));
export const numbered_code_starts_in_one_column = always(() => blocks.current.every((b) => b.codeXAligned));
export const code_area_never_collapses = always(() => blocks.current.every((b) => b.preHeight > 0));
export const page_stays_inside_viewport = always(() => blocks.current.every((b) => b.docFits));
