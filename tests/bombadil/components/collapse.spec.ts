import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/collapse", { widths: [1280, 390] });
const triggers = extract((s: State) => [...s.document.querySelectorAll(".ds-collapse__trigger")].map((t) => {
  const c = t.getAttribute("aria-controls");
  const panel = c ? s.document.getElementById(c) : null;
  return {
    expanded: t.getAttribute("aria-expanded"),
    data: t.hasAttribute("data-expanded"),
    disabled: (t as HTMLButtonElement).disabled,
    hasPanel: !!panel || t.getAttribute("aria-expanded") === "false",
    name: (t.textContent ?? "").trim().length > 0,
  };
}));
export const aria_expanded_matches_state = always(() => triggers.current.every((t) => (t.expanded === "true") === t.data));
export const open_trigger_controls_existing_panel = always(() => triggers.current.every((t) => t.hasPanel));
export const triggers_have_names = always(() => triggers.current.every((t) => t.name));
