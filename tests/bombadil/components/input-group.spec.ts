import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/input-group");
const groups = extract((s: State) => [...s.document.querySelectorAll(".ds-input-group")].map((g) => ({
  disabled: g.hasAttribute("data-disabled"), invalid: g.hasAttribute("data-invalid"),
  controls: [...g.querySelectorAll("input, textarea")].map((c) => ({ disabled: (c as HTMLInputElement).disabled, aria: c.getAttribute("aria-invalid") })),
  buttons: [...g.querySelectorAll("button")].map((b) => ({ disabled: b.disabled, name: (b.getAttribute("aria-label") || b.textContent || "").trim() })),
})));
export const disabled_propagates = always(() => groups.current.every((g) => !g.disabled || (g.controls.every((c) => c.disabled) && g.buttons.every((b) => b.disabled))));
export const invalid_propagates = always(() => groups.current.every((g) => !g.invalid || g.controls.every((c) => c.aria === "true")));
export const group_buttons_named = always(() => groups.current.every((g) => g.buttons.every((b) => b.name.length > 0)));
