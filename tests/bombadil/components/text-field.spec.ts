import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/text-field", { widths: [1280, 390] });
const fields = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield__input")].map((i) => {
  const el = i as HTMLInputElement;
  const d = el.getAttribute("aria-describedby");
  return { invalid: el.getAttribute("aria-invalid"), d, descExists: d ? !!s.document.getElementById(d) : true, named: !!(el.labels?.length || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) };
}));
export const described_by_resolves = always(() => fields.current.every((f) => f.descExists));
export const inputs_named = always(() => fields.current.every((f) => f.named));

// The size is one of the three the stylesheet draws; an unknown size would be an unstyled control.
const sizes = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield")].map((f) =>
  ["sm", "md", "lg"].filter((size) => f.classList.contains(`ds-textfield--${size}`)).length === 1));
export const textfield_uses_known_size = always(() => sizes.current.every(Boolean));

// aria-invalid and the control's invalid styling agree, and an invalid field's description is the error text.
const states = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield__input")].map((i) => {
  const el = i as HTMLInputElement, control = el.closest(".ds-textfield__control")!;
  const desc = el.getAttribute("aria-describedby") ? s.document.getElementById(el.getAttribute("aria-describedby")!) : null;
  return { invalid: el.getAttribute("aria-invalid") === "true", styled: control.classList.contains("ds-textfield__control--invalid"),
    descIsError: desc?.classList.contains("ds-field__error") ?? false };
}));
export const invalid_matches_error_description = always(() => states.current.every((f) => f.invalid === f.styled && (!f.invalid || f.descIsError)));

const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield")].map((f) => {
  const r = f.getBoundingClientRect(), pr = f.parentElement?.getBoundingClientRect();
  return !pr || (r.left >= pr.left - 1 && r.right <= pr.right + 1);
}));
export const textfield_fits_its_parent = always(eventually(() => fits.current.every(Boolean)).within(1, "seconds"));

// Affixes and the input stay inside the control: in a narrow host the affixes give up width instead of spilling.
const inside = extract((s: State) => [...s.document.querySelectorAll(".ds-textfield__control")].map((c) => {
  const r = c.getBoundingClientRect();
  return [...c.children].every((k) => { const kr = k.getBoundingClientRect(); return kr.left >= r.left - 1 && kr.right <= r.right + 1; });
}));
export const control_parts_stay_inside = always(eventually(() => inside.current.every(Boolean)).within(1, "seconds"));
