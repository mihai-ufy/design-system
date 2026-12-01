import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/accordion");
const triggers = extract((s: State) => [...s.document.querySelectorAll(".ds-accordion__trigger")].map((t) => {
  const id = t.getAttribute("aria-controls");
  const region = id ? s.document.getElementById(id) : null;
  return { expanded: t.getAttribute("aria-expanded"), data: t.hasAttribute("data-expanded"), hasRegion: !!region, regionRole: region?.getAttribute("role") ?? null };
}));
export const aria_expanded_matches_state = always(() => triggers.current.every((t) => (t.expanded === "true") === t.data && (t.expanded === "true" || t.expanded === "false")));
export const open_trigger_has_region = always(() => triggers.current.every((t) => t.expanded !== "true" || (t.hasRegion && t.regionRole === "region")));
const names = extract((s: State) => [...s.document.querySelectorAll(".ds-accordion__trigger")].map((t) => (t.textContent ?? "").trim().length > 0));
export const trigger_has_name = always(() => names.current.every(Boolean));
