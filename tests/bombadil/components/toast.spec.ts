import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/toast", { widths: [1280, 390] });
const toasts = extract((s: State) => [...s.document.querySelectorAll(".ds-toast")].map((t) => ({ role: t.getAttribute("role"), close: t.querySelector(".ds-toast__close")?.getAttribute("aria-label") ?? null, buttons: [...t.querySelectorAll("button")].every((b) => b.type === "button" && (b.textContent?.trim() || b.getAttribute("aria-label"))) })));
export const toasts_limited = always(() => toasts.current.length <= 5);
export const toast_accessible = always(() => toasts.current.every((t) => t.role !== null && t.close === "Dismiss" && t.buttons));
