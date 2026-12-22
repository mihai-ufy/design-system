import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/split-button", { widths: [1280, 390] });

const splits = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-split")].map((r) => {
    const toggle = r.querySelector(".ds-split__toggle") as HTMLElement | null;
    const main = r.querySelector(".ds-split__main") as HTMLElement | null;
    return {
      hasBoth: !!toggle && !!main,
      toggleLabel: toggle?.getAttribute("aria-label") ?? "",
      mainClasses: main?.className ?? "",
      toggleClasses: toggle?.className ?? "",
      // The wrapper must not draw wider than its host (a long label breaking inside, not spilling past it).
      hostFit: r.scrollWidth <= r.clientWidth + 1,
      expanded: toggle?.getAttribute("aria-expanded") ?? null,
      haspopup: toggle?.getAttribute("aria-haspopup") ?? null,
      mainName: ((main?.textContent ?? "").trim() || main?.getAttribute("aria-label")) ?? "",
      // The join: the toggle overlaps the main button's end border by 1px, so the halves meet with no gap
      // (a +1px gap shows page background between solid halves and makes a 3px seam for bordered ones) and
      // stretch to the same height.
      gap: toggle && main ? toggle.getBoundingClientRect().left - main.getBoundingClientRect().right : null,
      heightDiff: toggle && main ? Math.abs(toggle.getBoundingClientRect().height - main.getBoundingClientRect().height) : null,
    };
  }));
export const split_has_main_and_toggle = always(() => splits.current.every((x) => x.hasBoth));
export const split_toggle_labelled = always(() => splits.current.every((x) => x.toggleLabel.trim().length > 0));
export const split_uses_known_variant_and_size = always(() => splits.current.every((x) =>
  ["ds-btn--primary", "ds-btn--secondary", "ds-btn--ghost", "ds-btn--danger"].some((v) => x.mainClasses.includes(v) && x.toggleClasses.includes(v)) &&
  ["ds-btn--sm", "ds-btn--md", "ds-btn--lg"].some((v) => x.mainClasses.includes(v) && x.toggleClasses.includes(v))));
export const split_fits_its_host = always(() => splits.current.every((x) => x.hostFit));
export const split_toggle_expanded_is_boolean = always(() =>
  splits.current.every((x) => x.expanded === "true" || x.expanded === "false"));
export const split_main_named = always(() => splits.current.every((x) => x.mainName.length > 0));
export const halves_join_without_a_gap = always(() => splits.current.every((x) => x.gap !== null && x.gap >= -1.5 && x.gap <= 0.5 && (x.heightDiff ?? 1) < 1));
