import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/prompt-input");
const forms = extract((s: State) => [...s.document.querySelectorAll("form.ds-pi")].map((f) => {
  const ta = f.querySelector("textarea") as HTMLTextAreaElement;
  const send = f.querySelector("button[type=submit]") as HTMLButtonElement;
  return { text: ta.value.trim(), files: f.querySelectorAll(".ds-pi__file").length, disabled: ta.disabled, sendDisabled: send.disabled,
    sendLabel: send.getAttribute("aria-label"), formLabel: f.getAttribute("aria-label"), taLabel: ta.getAttribute("aria-label"), height: ta.style.height };
}));
export const prompt_send_disabled_when_empty = always(() => forms.current.every((f) => f.sendLabel !== "Send message" || f.disabled || f.sendDisabled === (f.text === "" && f.files === 0)));
export const prompt_has_names = always(() => forms.current.every((f) => !!f.formLabel && !!f.taLabel && !!f.sendLabel));
export const prompt_textarea_height_capped = always(() => forms.current.every((f) => !f.height || parseFloat(f.height) <= 200));
const removes = extract((s: State) => [...s.document.querySelectorAll(".ds-pi__file-remove")].map((b) => b.getAttribute("aria-label")));
export const prompt_remove_buttons_labelled = always(() => removes.current.every((l) => !!l && l.startsWith("Remove ")));
