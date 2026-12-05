import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/accordion", { widths: [1280, 390] });
const triggers = extract((s: State) => [...s.document.querySelectorAll(".ds-accordion__trigger")].map((t) => {
  const id = t.getAttribute("aria-controls");
  const region = id ? s.document.getElementById(id) : null;
  return { expanded: t.getAttribute("aria-expanded"), data: t.hasAttribute("data-expanded"), hasRegion: !!region, regionRole: region?.getAttribute("role") ?? null };
}));
export const aria_expanded_matches_state = always(() => triggers.current.every((t) => (t.expanded === "true") === t.data && (t.expanded === "true" || t.expanded === "false")));
export const open_trigger_has_region = always(() => triggers.current.every((t) => t.expanded !== "true" || (t.hasRegion && t.regionRole === "region")));
const names = extract((s: State) => [...s.document.querySelectorAll(".ds-accordion__trigger")].map((t) => (t.textContent ?? "").trim().length > 0));
export const trigger_has_name = always(() => names.current.every(Boolean));
