import { always, extract } from "@antithesishq/bombadil";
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
  return { n: slots.length, vals, hidden: hidden?.value ?? null, role: o.getAttribute("role"), named: !!o.getAttribute("aria-label"), contiguous: firstEmpty === -1 || vals.slice(firstEmpty).every((v) => v === "") };
}));
export const slots_hold_single_chars = always(() => otps.current.every((o) => o.vals.every((v) => v.length <= 1)));
export const otp_is_labelled_group = always(() => otps.current.every((o) => o.role === "group" && o.named));
export const hidden_input_matches_slots = always(() => otps.current.every((o) => o.hidden === null || o.hidden === o.vals.join("")));
