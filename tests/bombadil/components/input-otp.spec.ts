import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/input-otp", { widths: [1280, 390] });
const otps = extract((s: State) => [...s.document.querySelectorAll(".ds-input-otp")].map((o) => {
  const slots = [...o.querySelectorAll<HTMLInputElement>(".ds-input-otp__slot")];
  const vals = slots.map((i) => i.value);
  const hidden = o.querySelector<HTMLInputElement>("input[type=hidden]");
  const firstEmpty = vals.indexOf("");
  return { n: slots.length, vals, hidden: hidden?.value ?? null, role: o.getAttribute("role"), named: (o.getAttribute("aria-label") ?? "").trim().length > 0, contiguous: firstEmpty === -1 || vals.slice(firstEmpty).every((v) => v === ""), tabStop: slots.findIndex((i) => i.tabIndex === 0), expectedTab: firstEmpty === -1 ? slots.length - 1 : firstEmpty };
}));
export const slots_hold_single_chars = always(() => otps.current.every((o) => o.vals.every((v) => v.length <= 1)));
export const otp_is_labelled_group = always(() => otps.current.every((o) => o.role === "group" && o.named));
// A degenerate length drew no slots at all: every group keeps at least one slot.
export const otp_has_slots = always(() => otps.current.every((o) => o.n >= 1));
export const hidden_input_matches_slots = always(() => otps.current.every((o) => o.hidden === null || o.hidden === o.vals.join("")));

export const single_tab_stop_on_next_slot = always(() => otps.current.every((o) => o.tabStop === o.expectedTab));
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-input-otp")].map((o) => {
  const r = o.getBoundingClientRect(), p = o.parentElement?.getBoundingClientRect();
  const slots = [...o.querySelectorAll<HTMLElement>(".ds-input-otp__slot")].map((el) => el.getBoundingClientRect());
  return { fitsParent: !p || (r.left >= p.left - 1 && r.right <= p.right + 1), slotsInside: slots.every((sr) => sr.left >= r.left - 1 && sr.right <= r.right + 1), noInnerScroll: o.scrollWidth <= o.clientWidth + 1 };
}));
// The narrow-containers demo is a 200px host: every slot must stay on screen, not be clamped out of the box.
export const otp_fits_its_parent = always(eventually(() => boxes.current.every((x) => x.fitsParent && x.slotsInside)).within(1, "seconds"));
export const otp_no_inner_sideways_scroll = always(eventually(() => boxes.current.every((x) => x.noInnerScroll)).within(1, "seconds"));
