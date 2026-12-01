import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/checkbox");
const boxes = extract((s: State) => [...s.document.querySelectorAll(".ds-checkbox input")].map((i) => ({ checked: (i as HTMLInputElement).checked, aria: i.getAttribute("aria-checked"), ind: (i as HTMLInputElement).indeterminate })));
export const checkbox_aria_matches_state = always(() => boxes.current.every((b) => b.aria === null || b.aria === String(b.checked) || (b.aria === "mixed" && b.ind)));
const names = extract((s: State) => [...s.document.querySelectorAll(".ds-checkbox")].map((c) => (c.querySelector(".ds-checkbox__label")?.textContent ?? "").trim().length > 0));
export const checkbox_has_label = always(() => names.current.every(Boolean));
