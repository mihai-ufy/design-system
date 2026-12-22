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
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-accordion")].map((a) => ({ w: a.getBoundingClientRect().width, sw: a.scrollWidth, cw: a.clientWidth })));
export const accordion_fits_its_host = always(() => boxes.current.every((b) => b.w <= b.cw + 1 && b.sw <= b.cw + 1));
const titles = extract((s: State) => [...s.document.querySelectorAll(".ds-accordion__title")].map((t) => ({ w: t.getBoundingClientRect().width, sw: t.scrollWidth, host: t.closest(".ds-accordion")?.getBoundingClientRect().width ?? 0 })));
export const title_inside_host = always(() => titles.current.every((t) => t.w <= t.host + 1 && t.sw <= t.w + 1));
