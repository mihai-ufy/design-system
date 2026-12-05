import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/button", { widths: [1280, 390] });
const btns = extract((s: State) => [...s.document.querySelectorAll("button.ds-btn")].map((b) => ({ name: ((b.textContent ?? "").trim() || b.getAttribute("aria-label") || ""), type: b.getAttribute("type"), busy: b.getAttribute("aria-busy"), dis: (b as HTMLButtonElement).disabled || b.getAttribute("aria-disabled") === "true" })));
export const button_has_name = always(() => btns.current.every((b) => b.name.length > 0));
export const button_has_type = always(() => btns.current.every((b) => b.type !== null));
// A loading button is inert: aria-disabled (it keeps focus), or disabled when it is also disabled.
export const busy_buttons_disabled = always(() => btns.current.every((b) => b.busy !== "true" || b.dis));
