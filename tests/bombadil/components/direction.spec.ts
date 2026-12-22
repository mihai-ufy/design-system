import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/direction", { widths: [1280, 390] });

const dirs = extract((s: State) => [...s.document.querySelectorAll(".ds-direction")].map((d) => d.getAttribute("dir")));
export const providers_have_valid_dir = always(() => dirs.current.every((d) => d === "ltr" || d === "rtl"));

// The hook must agree with the wrapper it sits in (a degenerate direction used to leak
// verbatim into both), and the wrapper must draw no box of its own: display: contents,
// so children flow in the host at any width and a narrow host cannot clip them.
const shown = extract((s: State) => [...s.document.querySelectorAll(".ds-direction")].map((d) => {
  const r = d.getBoundingClientRect();
  return { dir: d.getAttribute("dir"), hook: (d.querySelector("code")?.textContent ?? "").trim(), role: d.getAttribute("role"), w: r.width, h: r.height };
}));
export const hook_agrees_with_wrapper = always(() => shown.current.every((p) => (p.hook === "ltr" || p.hook === "rtl") && p.hook === p.dir));
export const wrapper_draws_no_box_and_no_role = always(() => shown.current.every((p) => p.w === 0 && p.h === 0 && p.role === null));
