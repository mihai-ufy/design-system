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
  return {
    lines: lines.length,
    numsOk: nums.length === 0 || (nums.length === lines.length && nums.every((n, i) => n === String(i + 1))),
    btnName: btn ? (btn.getAttribute("aria-label") ?? "") : "none",
    btnType: btn?.getAttribute("type") ?? "none",
    focusable: b.querySelector("pre")?.getAttribute("tabindex") === "0",
  };
}));
export const line_numbers_sequential = always(() => blocks.current.every((b) => b.numsOk));
export const copy_button_named = always(() => blocks.current.every((b) => ["Copy code", "Copied", "Copy failed"].includes(b.btnName)));
export const copy_button_not_submit = always(() => blocks.current.every((b) => b.btnType === "button"));
export const code_is_keyboard_scrollable = always(() => blocks.current.every((b) => b.focusable && b.lines > 0));
