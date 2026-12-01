import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/theme-switcher");
const groups = extract((s: State) => ({
  theme: s.document.documentElement.dataset.theme ?? null,
  groups: [...s.document.querySelectorAll(".ds-theme")].map((g) => {
    const o = [...g.querySelectorAll("[role=radio]")];
    return { checked: o.filter((b) => b.getAttribute("aria-checked") === "true").length, tabbable: o.filter((b) => b.getAttribute("tabindex") === "0").length, named: !!g.getAttribute("aria-label") };
  }),
}));
export const exactly_one_checked_and_tabbable = always(() => groups.current.groups.every((g) => g.checked === 1 && g.tabbable === 1 && g.named));
export const theme_is_light_or_dark = always(() => groups.current.theme === null || ["light", "dark"].includes(groups.current.theme));
