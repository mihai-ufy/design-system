import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/context", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const trig = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__trigger")].map((b) => ({
  name: (b.textContent ?? "").replace(/\s+/g, " ").trim(), expanded: b.getAttribute("aria-expanded"),
})));
export const trigger_name_states_usage = always(() => trig.current.every((t) => /^Context window \d+% used$/.test(t.name)));
export const trigger_has_expanded_state = always(() => trig.current.every((t) => t.expanded === "true" || t.expanded === "false"));
const bars = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__content [role=progressbar]")].map((p) => ({
  now: Number(p.getAttribute("aria-valuenow")), max: Number(p.getAttribute("aria-valuemax") ?? 100), label: p.getAttribute("aria-label") ?? p.getAttribute("aria-labelledby"),
})));
export const usage_bar_in_bounds = always(() => bars.current.every((b) => b.now >= 0 && b.now <= b.max));
export const usage_bar_labelled = always(() => bars.current.every((b) => !!b.label));

// The panel gives up its 220px floor and long model ids break inside, so a 200px host holds the content.
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__content")].map((c) => c.scrollWidth <= c.clientWidth + 1));
export const content_fits_its_host = always(() => fits.current.every(Boolean));
// Degenerate counts must never leak NaN or Infinity into the panel or the trigger name.
const cleanText = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__content, .ds-aictx__trigger")].map((c) => !/NaN|Infinity|undefined/.test(c.textContent ?? "")));
export const no_nan_or_infinity_text = always(() => cleanText.current.every(Boolean));
const ringDash = extract((s: State) => [...s.document.querySelectorAll(".ds-aictx__ring-fg")].map((c) => (c.getAttribute("stroke-dasharray") ?? "").split(" ").every((v) => Number.isFinite(Number(v)))));
export const ring_geometry_finite = always(() => ringDash.current.every(Boolean));
