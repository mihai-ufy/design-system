import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/confirmation");
const cs = extract((s: State) => [...s.document.querySelectorAll(".ds-confirmation")].map((c) => {
  const vis = (sel: string) => [...c.querySelectorAll(sel)].some((e) => getComputedStyle(e).display !== "none");
  return { state: c.getAttribute("data-state"), request: vis(".ds-confirmation__request"), actions: vis(".ds-confirmation__actions"),
    accepted: vis(".ds-confirmation__accepted"), rejected: vis(".ds-confirmation__rejected") };
}));
export const state_is_valid = always(() => cs.current.every((c) => ["approval-requested", "approved", "denied"].includes(c.state ?? "")));
export const requested_shows_no_result = always(() => cs.current.every((c) => c.state !== "approval-requested" || (!c.accepted && !c.rejected)));
export const approved_shows_only_acceptance = always(() => cs.current.every((c) => c.state !== "approved" || (!c.rejected && !c.actions && !c.request)));
export const denied_shows_only_rejection = always(() => cs.current.every((c) => c.state !== "denied" || (!c.accepted && !c.actions && !c.request)));
const names = extract((s: State) => [...s.document.querySelectorAll(".ds-confirmation button")].filter((b) => getComputedStyle(b).display !== "none").every((b) => (b.textContent ?? "").trim().length > 0));
export const buttons_named = always(() => names.current);
