import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/phone", { widths: [1280, 390] });
const phones = extract((s: State) => [...s.document.querySelectorAll(".ds-phone")].map((p) => {
  const r = p.getBoundingClientRect();
  const screen = p.querySelector(".ds-phone__screen") as HTMLElement | null;
  const sr = screen?.getBoundingClientRect();
  const notch = p.querySelector(".ds-phone__notch")?.getBoundingClientRect();
  const parent = p.parentElement?.getBoundingClientRect();
  const cs = s.window.getComputedStyle(p);
  const scs = screen ? s.window.getComputedStyle(screen) : null;
  return {
    hasScreen: !!screen,
    notchHidden: p.querySelector(".ds-phone__notch")?.getAttribute("aria-hidden") === "true",
    // 9:19 at every drawn size, including the 240px frame capped to its 160px host.
    ratio: r.width > 0 && Math.abs(r.height / r.width - 19 / 9) < 0.01,
    // The notch stays centred on the frame and inside it, clear of the screen's top edge.
    notchCentred: !!notch && Math.abs((notch.left + notch.right) / 2 - (r.left + r.right) / 2) <= 1 && notch.top >= r.top && notch.bottom <= r.bottom,
    // The frame never pushes past its host, and the screen's radius runs concentric with the frame's.
    fitsParent: !parent || (r.left >= parent.left - 1 && r.right <= parent.right + 1),
    concentric: !!scs && parseFloat(scs.borderTopLeftRadius) === parseFloat(cs.borderTopLeftRadius) - 9,
    // A long word in the screen breaks instead of making it scroll sideways.
    screenFits: !!screen && screen.scrollWidth <= screen.clientWidth + 1,
  };
}));
export const phone_has_screen_and_decorative_notch = always(() => phones.current.every((p) => p.hasScreen && p.notchHidden));
export const phone_keeps_ratio_notch_and_host_fit = always(() => phones.current.every((p) => p.ratio && p.notchCentred && p.fitsParent && p.concentric && p.screenFits));
