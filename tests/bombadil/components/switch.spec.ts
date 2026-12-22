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
    const size = ["sm", "md", "lg"].find((s) => r.classList.contains(`ds-switch--${s}`));
    const declared = { sm: [32, 18], md: [40, 22], lg: [48, 26] }[size ?? "md"];
    const ctlSize = [Math.round(ctlRect.width), Math.round(ctlRect.height)];
    // At sm the hit strip reaches 3px past the 18px track: a point 2px above it must still land on the track.
    const smHitAbove2 = size === "sm" && ctlRect.top > 48 && ctlRect.bottom < s.window.innerHeight - 8
      ? s.document.elementFromPoint(ctlRect.left + ctlRect.width / 2, ctlRect.top - 2) === ctl
      : true;
    return {
      fitsParent,
      hitStrip: hitAbove,
      smHitStrip: smHitAbove2,
      knownSize: !!size && ["sm", "md", "lg"].filter((x) => r.classList.contains(`ds-switch--${x}`)).length === 1,
      declaredSize: ctlSize[0] === declared[0] && ctlSize[1] === declared[1],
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
// A point 1px above any track still lands on its hit strip.
export const switch_track_hit_strip = always(eventually(() => switches.current.every((x) => x.hitStrip)).within(1, "seconds"));
// The sm track is 18px tall: its hit strip must reach 24px, so 2px above the track still lands on it.
export const switch_sm_hit_strip = always(eventually(() => switches.current.every((x) => x.smHitStrip)).within(1, "seconds"));
// Unknown sizes read as md, and the rendered track is exactly its declared size (border-box).
export const switch_known_declared_size = always(() => switches.current.every((x) => x.knownSize && x.declaredSize));
export const switch_aria_matches_checked = always(() =>
  switches.current.every((x) => x.aria === null || x.aria === String(x.checked)));
export const switch_visual_matches_checked = always(() => switches.current.every((x) => x.data === x.checked));
export const switch_has_name = always(() => switches.current.every((x) => x.name.length > 0));
