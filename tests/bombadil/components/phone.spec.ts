import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/phone", { widths: [1280, 390] });
const phones = extract((s: State) => [...s.document.querySelectorAll(".ds-phone")].map((p) => {
  const r = p.getBoundingClientRect();
  const screen = p.querySelector(".ds-phone__screen");
  return { w: r.width, h: r.height, hasScreen: !!screen, notchHidden: p.querySelector(".ds-phone__notch")?.getAttribute("aria-hidden") === "true" };
}));
export const phone_has_screen_and_decorative_notch = always(() => phones.current.every((p) => p.hasScreen && p.notchHidden));
export const phone_is_portrait = always(() => phones.current.every((p) => p.w === 0 || p.h > p.w));
