import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/confirmation", { widths: [1280, 390] });
const cs = extract((s: State) => [...s.document.querySelectorAll(".ds-confirmation")].map((c) => {
  const vis = (sel: string) => [...c.querySelectorAll(sel)].some((e) => getComputedStyle(e).display !== "none");
  return { state: c.getAttribute("data-state"), request: vis(".ds-confirmation__request"), actions: vis(".ds-confirmation__actions"),
    accepted: vis(".ds-confirmation__accepted"), rejected: vis(".ds-confirmation__rejected") };
}));
export const state_is_valid = always(() => cs.current.every((c) => ["approval-requested", "approved", "denied"].includes(c.state ?? "")));
export const requested_shows_no_result = always(() => cs.current.every((c) => c.state !== "approval-requested" || (!c.accepted && !c.rejected)));
export const approved_shows_only_acceptance = always(() => cs.current.every((c) => c.state !== "approved" || (!c.rejected && !c.actions && !c.request)));
export const denied_shows_only_rejection = always(() => cs.current.every((c) => c.state !== "denied" || (!c.accepted && !c.actions && !c.request)));
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-confirmation")].map((c) => ({ sw: c.scrollWidth, cw: c.clientWidth })));
export const confirmation_fits_its_host = always(() => fits.current.every((h) => h.sw <= h.cw + 1));
const names = extract((s: State) => [...s.document.querySelectorAll(".ds-confirmation button")].filter((b) => getComputedStyle(b).display !== "none").every((b) => (b.textContent ?? "").trim().length > 0));
export const buttons_named = always(() => names.current);
