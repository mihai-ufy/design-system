import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/collapse", { widths: [1280, 390] });
const triggers = extract((s: State) => [...s.document.querySelectorAll(".ds-collapse__trigger")].map((t) => {
  const c = t.getAttribute("aria-controls");
  const panel = c ? s.document.getElementById(c) : null;
  const root = t.closest(".ds-collapse")!;
  const icon = t.querySelector(".ds-collapse__icon")?.getBoundingClientRect();
  const tr = t.getBoundingClientRect();
  return {
    // Group items carry only ds-collapse--grouped; the size lives on the group (or the single) root.
    size: [...(t.closest(".ds-collapse--sm, .ds-collapse--md, .ds-collapse--lg")?.classList ?? [])].find((c) => /^ds-collapse--(sm|md|lg)$/.test(c)) ?? "",
    expanded: t.getAttribute("aria-expanded"),
    data: t.hasAttribute("data-expanded"),
    disabled: (t as HTMLButtonElement).disabled,
    hasPanel: !!panel || t.getAttribute("aria-expanded") === "false",
    name: (t.textContent ?? "").trim().length > 0,
    overflow: root.scrollWidth - root.clientWidth,
    // The chevron rotates on toggle, so its bounding box grows ~3px past its 16px box at 45°: judge by its centre.
    iconInTrigger: !icon || (icon.left + icon.width / 2 <= tr.right && icon.left + icon.width / 2 >= tr.left),
  };
}));
export const aria_expanded_matches_state = always(() => triggers.current.every((t) => (t.expanded === "true") === t.data));
export const open_trigger_controls_existing_panel = always(() => triggers.current.every((t) => t.hasPanel));
export const triggers_have_names = always(() => triggers.current.every((t) => t.name));
// A long unbreakable word (the URL demo) breaks inside the section instead of pushing the chevron out of the trigger.
// 4px of slack, not 1: a rotating chevron contributes its rotated bounding box to scrollWidth. A long word
// before the fix overflowed by hundreds of px, so this still catches it.
export const long_words_fit = always(() => triggers.current.every((t) => t.overflow <= 4 && t.iconInTrigger));
// An unknown size landed a class with no stylesheet (no pad/font vars), so only the three drawn sizes appear.
export const known_sizes = always(() => triggers.current.every((t) => ["ds-collapse--sm", "ds-collapse--md", "ds-collapse--lg"].includes(t.size)));

// A non-string class leaked onto the root (class={123} drew a "123" class): every token on a collapse root is a ds- class.
const roots = extract((s: State) => [...s.document.querySelectorAll(".ds-collapse, .ds-collapse-group")].flatMap((el) => [...el.classList]));
export const roots_carry_only_ds_classes = always(() => roots.current.every((c) => c.startsWith("ds-")));
