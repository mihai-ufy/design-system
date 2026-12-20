import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/radio", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll('.ds-radio[role="radiogroup"]')].map((g) => {
  const inputs = [...g.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  return { checked: inputs.filter((i) => i.checked).length, names: [...new Set(inputs.map((i) => i.name))].length, labelled: !!g.getAttribute("aria-labelledby") || !!g.getAttribute("aria-label") };
}));
const itemBoxes = extract((s: State) => [...s.document.querySelectorAll(".ds-radio__item")].map((item) => {
  const rect = item.getBoundingClientRect();
  const parentRect = item.parentElement?.getBoundingClientRect();
  const ctl = item.querySelector(".ds-radio__control") as HTMLElement;
  const ctlRect = ctl.getBoundingClientRect();
  // A point just inside the hit strip above the circle (1px shy of its -4px / -5px edge) lands on it, only while the item is fully clear of the sticky header.
  const hitAbove = ctlRect.top > 72 && ctlRect.bottom < s.window.innerHeight - 8
    ? s.document.elementFromPoint(ctlRect.left + ctlRect.width / 2, ctlRect.top - (ctlRect.width < 16 ? 4 : 3)) === ctl
    : true;
  return {
    fitsParent: !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1),
    hitStrip: hitAbove,
  };
}));
// The long-label demo (a 200px container) must break inside it, not push the circle past the container.
// Eventually: an item can be mid-resize when the viewport width switches.
export const radio_item_fits_its_parent = always(eventually(() => itemBoxes.current.every((x) => x.fitsParent)).within(1, "seconds"));
// The circle renders 16px (14px at sm): a point just above it still lands on the circle's hit strip.
export const radio_circle_hit_strip = always(eventually(() => itemBoxes.current.every((x) => x.hitStrip)).within(1, "seconds"));
export const radio_at_most_one_checked = always(() => groups.current.every((g) => g.checked <= 1));
export const radio_group_shares_name = always(() => groups.current.every((g) => g.names === 1));
export const radio_group_labelled = always(() => groups.current.every((g) => g.labelled));
