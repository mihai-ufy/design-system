import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/avatar", { widths: [1280, 390] });
const avs = extract((s: State) => [...s.document.querySelectorAll(".ds-avatar")].map((a) => ({
  role: a.getAttribute("role"),
  name: (a.getAttribute("aria-label") ?? "").length > 0,
  visible: !!a.querySelector(".ds-avatar__fallback") || !!a.querySelector("img"),
  w: a.getBoundingClientRect().width, h: a.getBoundingClientRect().height,
})));
export const avatars_are_named_images = always(() => avs.current.every((a) => a.role === "img" && a.name));
export const avatars_show_something = always(() => avs.current.every((a) => a.visible));
export const avatars_are_square_boxes = always(() => avs.current.every((a) => Math.abs(a.w - a.h) < 1));
