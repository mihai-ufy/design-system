import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/toggle-group", { widths: [1280, 390] });

const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-togglegroup")].map((g) => {
  const items = [...g.querySelectorAll("button")];
  return {
    role: g.getAttribute("role"), type: g.getAttribute("data-type"), n: items.length,
    values: items.map((b) => b.getAttribute("data-value")),
    pressed: items.filter((b) => b.getAttribute("aria-pressed") === "true").length,
    named: items.every((b) => (b.textContent ?? "").trim() || b.getAttribute("aria-label")),
    tabStops: items.filter((b) => b.tabIndex === 0).length,
    enabled: items.filter((b) => !(b as HTMLButtonElement).disabled).length,
  };
}));
export const groups_are_named_toggle_groups = always(() => groups.current.every((g) => g.role === "group" && (g.type === "single" || g.type === "multiple") && g.named));
export const single_groups_have_at_most_one_pressed = always(() => groups.current.every((g) => g.type !== "single" || g.pressed <= 1));
export const pressed_within_item_count = always(() => groups.current.every((g) => g.pressed <= g.n));
export const values_are_unique = always(() => groups.current.every((g) => g.values.every((v) => v) && new Set(g.values).size === g.values.length));
export const exactly_one_tab_stop_when_enabled = always(() => groups.current.every((g) => g.tabStops === (g.enabled ? 1 : 0)));

const known = extract((s: State) => [...s.document.querySelectorAll(".ds-togglegroup")].map((g) => ({
  group: ["default", "outline"].filter((v) => g.classList.contains(`ds-togglegroup--${v}`)).length === 1
    && ["horizontal", "vertical"].filter((o) => g.classList.contains(`ds-togglegroup--${o}`)).length === 1
    && g.getAttribute("data-orientation") === (g.classList.contains("ds-togglegroup--vertical") ? "vertical" : "horizontal"),
  items: [...g.querySelectorAll("button")].every((b) =>
    ["default", "outline"].filter((v) => b.classList.contains(`ds-toggle--${v}`)).length === 1
    && ["sm", "md", "lg"].filter((z) => b.classList.contains(`ds-toggle--${z}`)).length === 1
    && (b.getAttribute("aria-pressed") === "true" || b.getAttribute("aria-pressed") === "false")),
})));
export const groups_use_known_classes = always(() => known.current.every((g) => g.group && g.items));

const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-togglegroup")].map((g) => {
  const r = g.getBoundingClientRect(), pr = g.parentElement?.getBoundingClientRect();
  return !pr || (r.left >= pr.left - 1 && r.right <= pr.right + 1);
}));
export const groups_fit_their_parent = always(eventually(() => fits.current.every(Boolean)).within(1, "seconds"));
