import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/button-group", { widths: [1280, 390] });
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group")].map((g) => ({ role: g.getAttribute("role"), orient: g.getAttribute("data-orientation"), cls: g.classList.contains("ds-btn-group--" + g.getAttribute("data-orientation")) })));
export const group_semantics = always(() => groups.current.every((g) => g.role === "group" && (g.orient === "horizontal" || g.orient === "vertical") && g.cls));
const btns = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group button")].map((b) => ((b.textContent ?? "").trim() || b.getAttribute("aria-label") || "").length > 0));
export const group_buttons_named = always(() => btns.current.every(Boolean));
