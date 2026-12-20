import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/relative-time-card", { widths: [1280, 390], hover: "time.ds-reltime" });
const times = extract((s: State) => [...s.document.querySelectorAll("time.ds-reltime")].map((t) => ({ dt: t.getAttribute("datetime"), text: (t.textContent ?? "").trim(), tab: t.getAttribute("tabindex") })));
export const reltime_has_valid_datetime = always(() => times.current.every((t) => !!t.dt && !Number.isNaN(Date.parse(t.dt))));
export const reltime_has_text_and_focusable = always(() => times.current.every((t) => t.text.length > 0 && t.tab === "0"));
