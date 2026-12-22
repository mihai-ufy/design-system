import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/input-group", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-input-group")].map((g) => {
  const rect = g.getBoundingClientRect();
  const parentRect = g.parentElement?.getBoundingClientRect();
  // The long-addon demo sits in a 200px container: the group must fit it, and its control keeps a usable width.
  const fitsParent = !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1);
  const control = g.querySelector("input, textarea") as HTMLElement | null;
  return {
    fitsParent, controlWidth: control ? control.getBoundingClientRect().width : 0,
    disabled: g.hasAttribute("data-disabled"), invalid: g.hasAttribute("data-invalid"),
    controls: [...g.querySelectorAll("input, textarea")].map((c) => ({ disabled: (c as HTMLInputElement).disabled, aria: c.getAttribute("aria-invalid") })),
    buttons: [...g.querySelectorAll("button")].map((b) => ({ disabled: b.disabled, name: (b.getAttribute("aria-label") || b.textContent || "").trim() })),
  };
}));
export const disabled_propagates = always(() => groups.current.every((g) => !g.disabled || (g.controls.every((c) => c.disabled) && g.buttons.every((b) => b.disabled))));
export const invalid_propagates = always(() => groups.current.every((g) => !g.invalid || g.controls.every((c) => c.aria === "true")));
export const group_buttons_named = always(() => groups.current.every((g) => g.buttons.every((b) => b.name.length > 0)));
// Eventually: a group can be mid-resize when the viewport width switches.
export const group_fits_its_container = always(eventually(() => groups.current.every((g) => g.fitsParent)).within(1, "seconds"));
export const group_control_keeps_width = always(eventually(() => groups.current.every((g) => g.controlWidth >= 64)).within(1, "seconds"));
const addons = extract((s: State) => [...s.document.querySelectorAll(".ds-input-group__addon")].map((a) => ({
  align: a.getAttribute("data-align"), cls: a.className,
})));
export const addon_align_known = always(() => addons.current.every((a) => (a.align === "start" || a.align === "end") && !/undefined|null/.test(a.cls) && a.cls === a.cls.trim()));
const groupButtons = extract((s: State) => [...s.document.querySelectorAll(".ds-input-group__button")].map((b) => b.className));
export const group_button_class_clean = always(() => groupButtons.current.every((c) => !/undefined|null/.test(c) && /(?:^| )ds-btn--(?:primary|secondary|ghost|danger)(?: |$)/.test(c) && /(?:^| )ds-btn--(?:sm|md|lg)(?: |$)/.test(c)));
