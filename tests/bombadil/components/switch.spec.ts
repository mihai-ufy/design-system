import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/switch");

const switches = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-switch")].map((r) => {
    const input = r.querySelector("input") as HTMLInputElement;
    const ctl = r.querySelector(".ds-switch__control") as HTMLElement;
    return {
      checked: input.checked,
      aria: input.getAttribute("aria-checked"),
      role: input.getAttribute("role"),
      data: ctl.hasAttribute("data-checked"),
      name: (r.querySelector(".ds-switch__label")?.textContent ?? "").trim(),
    };
  }));
export const switch_aria_matches_checked = always(() =>
  switches.current.every((x) => x.aria === null || x.aria === String(x.checked)));
export const switch_visual_matches_checked = always(() => switches.current.every((x) => x.data === x.checked));
export const switch_has_name = always(() => switches.current.every((x) => x.name.length > 0));
