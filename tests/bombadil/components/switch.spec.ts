import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/switch", { widths: [1280, 390] });

const switches = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-switch")].map((r) => {
    const input = r.querySelector("input") as HTMLInputElement;
    const ctl = r.querySelector(".ds-switch__control") as HTMLElement;
    const ctlRect = ctl.getBoundingClientRect();
    // A point 1px above the track lands on its hit strip, only while the row is fully clear of the sticky header.
    const hitAbove = ctlRect.top > 48 && ctlRect.bottom < s.window.innerHeight - 8
      ? s.document.elementFromPoint(ctlRect.left + ctlRect.width / 2, ctlRect.top - 1) === ctl
      : true;
    const rect = r.getBoundingClientRect();
    const parentRect = r.parentElement?.getBoundingClientRect();
    const fitsParent = !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1);
    return {
      fitsParent,
      hitStrip: hitAbove,
      checked: input.checked,
      aria: input.getAttribute("aria-checked"),
      role: input.getAttribute("role"),
      data: ctl.hasAttribute("data-checked"),
      name: (r.querySelector(".ds-switch__label")?.textContent ?? "").trim(),
    };
  }));
// The long-label demo (a 200px container) must break inside it, not push the track past the container.
// Eventually: a row can be mid-resize when the viewport width switches.
export const switch_fits_its_container = always(eventually(() => switches.current.every((x) => x.fitsParent)).within(1, "seconds"));
// The sm track renders 22px tall: a point 1px above it still lands on the track's hit strip.
export const switch_track_hit_strip = always(eventually(() => switches.current.every((x) => x.hitStrip)).within(1, "seconds"));
export const switch_aria_matches_checked = always(() =>
  switches.current.every((x) => x.aria === null || x.aria === String(x.checked)));
export const switch_visual_matches_checked = always(() => switches.current.every((x) => x.data === x.checked));
export const switch_has_name = always(() => switches.current.every((x) => x.name.length > 0));
