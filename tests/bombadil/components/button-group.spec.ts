import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/button-group");
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group")].map((g) => ({ role: g.getAttribute("role"), orient: g.getAttribute("data-orientation"), cls: g.classList.contains("ds-btn-group--" + g.getAttribute("data-orientation")) })));
export const group_semantics = always(() => groups.current.every((g) => g.role === "group" && (g.orient === "horizontal" || g.orient === "vertical") && g.cls));
const btns = extract((s: State) => [...s.document.querySelectorAll(".ds-btn-group button")].map((b) => ((b.textContent ?? "").trim() || b.getAttribute("aria-label") || "").length > 0));
export const group_buttons_named = always(() => btns.current.every(Boolean));
