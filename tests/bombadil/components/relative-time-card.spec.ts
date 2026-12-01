import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/relative-time-card");
const times = extract((s: State) => [...s.document.querySelectorAll("time.ds-reltime")].map((t) => ({ dt: t.getAttribute("datetime"), text: (t.textContent ?? "").trim(), tab: t.getAttribute("tabindex") })));
export const reltime_has_valid_datetime = always(() => times.current.every((t) => !!t.dt && !Number.isNaN(Date.parse(t.dt))));
export const reltime_has_text_and_focusable = always(() => times.current.every((t) => t.text.length > 0 && t.tab === "0"));
