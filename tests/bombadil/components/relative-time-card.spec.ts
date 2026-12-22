import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/relative-time-card", { widths: [1280, 390], hover: "time.ds-reltime" });
const times = extract((s: State) => [...s.document.querySelectorAll("time.ds-reltime")].map((t) => { const r = t.getBoundingClientRect(); return { dt: t.getAttribute("datetime"), text: (t.textContent ?? "").trim(), tab: t.getAttribute("tabindex"), left: r.left, right: r.right, w: r.width, h: r.height, vw: s.window.innerWidth }; }));
export const reltime_has_valid_datetime = always(() => times.current.every((t) => !!t.dt && !Number.isNaN(Date.parse(t.dt))));
export const reltime_has_text_and_focusable = always(() => times.current.every((t) => t.text.length > 0 && t.tab === "0"));
// The 96px-host demo: a time never pushes past the window (its 2px negative-margin hit strip included), at either width.
export const reltime_stays_inside_the_window = always(() => times.current.every((t) => t.left >= -1 && t.right <= t.vw + 1));
// A flex/grid host must not collapse the text to a one-character tower (overflow-wrap: anywhere did that): at most
// two lines (58px with the 8px hit padding) and at least the shortest text's width on the page.
export const reltime_never_collapses_to_a_tower = always(() => times.current.every((t) => t.h <= 60 && t.w >= 36));
