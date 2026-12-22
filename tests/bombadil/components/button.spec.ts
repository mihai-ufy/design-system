import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/button", { widths: [1280, 390] });
const btns = extract((s: State) => [...s.document.querySelectorAll("button.ds-btn, a.ds-btn")].map((b) => {
  const rect = b.getBoundingClientRect();
  const parentRect = b.parentElement?.getBoundingClientRect();
  return { isButton: b.tagName === "BUTTON", name: ((b.textContent ?? "").trim() || b.getAttribute("aria-label") || ""), type: b.getAttribute("type"), busy: b.getAttribute("aria-busy"),
    dis: (b as HTMLButtonElement).disabled || b.getAttribute("aria-disabled") === "true",
    fitsParent: !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1),
    internalOverflow: b.scrollWidth - b.clientWidth };
}));
export const button_has_name = always(() => btns.current.every((b) => b.name.length > 0));
export const button_has_type = always(() => btns.current.filter((b) => b.isButton).every((b) => b.type !== null));
// A loading button is inert: aria-disabled (it keeps focus), or disabled when it is also disabled.
export const busy_buttons_disabled = always(() => btns.current.every((b) => b.busy !== "true" || b.dis));
// Eventually: a button can be mid-resize when the viewport width switches.
// A long label wraps inside its button instead of pushing it past its host or spilling inside it.
export const button_fits_its_parent = always(eventually(() => btns.current.every((b) => b.fitsParent)).within(1, "seconds"));
export const button_label_stays_inside = always(eventually(() => btns.current.every((b) => b.internalOverflow <= 1)).within(1, "seconds"));

