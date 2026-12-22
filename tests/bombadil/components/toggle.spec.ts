import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/toggle", { widths: [1280, 390] });
const toggles = extract((s: State) => [...s.document.querySelectorAll("button.ds-toggle:not([data-key])")].filter((b) => !b.closest(".ds-togglegroup")).map((b) => ({ p: b.getAttribute("aria-pressed"), type: (b as HTMLButtonElement).type, named: !!((b.textContent ?? "").trim() || b.getAttribute("aria-label")) })));
export const pressed_is_boolean = always(() => toggles.current.every((t) => t.p === "true" || t.p === "false"));
export const toggles_are_named_buttons = always(() => toggles.current.every((t) => t.type === "button" && t.named));

const known = extract((s: State) => [...s.document.querySelectorAll("button.ds-toggle")].map((b) => ({
  // Only classes with a stylesheet: unknown variant/size values read as the default they draw as.
  variant: ["default", "outline"].filter((v) => b.classList.contains(`ds-toggle--${v}`)).length === 1,
  size: ["sm", "md", "lg"].filter((z) => b.classList.contains(`ds-toggle--${z}`)).length === 1,
  heightOk: (() => { const h = b.getBoundingClientRect().height; return b.classList.contains("ds-toggle--sm") ? h >= 32 - 1 : b.classList.contains("ds-toggle--lg") ? h >= 48 - 1 : h >= 40 - 1; })(),
})));
export const toggles_use_known_classes_and_control_heights = always(() => known.current.every((t) => t.variant && t.size && t.heightOk));
const fits = extract((s: State) => [...s.document.querySelectorAll("button.ds-toggle")].map((b) => {
  const r = b.getBoundingClientRect(); const pr = b.parentElement?.getBoundingClientRect();
  return !pr || (r.left >= pr.left - 1 && r.right <= pr.right + 1);
}));
export const toggles_fit_their_parent = always(eventually(() => fits.current.every(Boolean)).within(1, "seconds"));
