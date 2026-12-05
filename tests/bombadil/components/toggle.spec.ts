import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/toggle", { widths: [1280, 390] });
const toggles = extract((s: State) => [...s.document.querySelectorAll("button.ds-toggle:not([data-key])")].filter((b) => !b.closest(".ds-togglegroup")).map((b) => ({ p: b.getAttribute("aria-pressed"), type: (b as HTMLButtonElement).type, named: !!((b.textContent ?? "").trim() || b.getAttribute("aria-label")) })));
export const pressed_is_boolean = always(() => toggles.current.every((t) => t.p === "true" || t.p === "false"));
export const toggles_are_named_buttons = always(() => toggles.current.every((t) => t.type === "button" && t.named));
