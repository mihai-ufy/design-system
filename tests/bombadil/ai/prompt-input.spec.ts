import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks, typing (paragraphs too) and keys, plus files from the picker, dropped on the field and pasted into it, at desktop
// and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/prompt-input", { files: { drop: "form.ds-pi", paste: ".ds-pi__textarea" }, paragraphs: true, widths: [1280, 600, 390] });

const forms = extract((s: State) => [...s.document.querySelectorAll("form.ds-pi")].map((f) => {
  const ta = f.querySelector("textarea") as HTMLTextAreaElement;
  const send = f.querySelector("button[type=submit]") as HTMLButtonElement;
  return { text: ta.value.trim(), files: f.querySelectorAll(".ds-pi__file").length, disabled: ta.disabled, sendDisabled: send.disabled || send.getAttribute("aria-disabled") === "true",
    sendLabel: send.getAttribute("aria-label"), formLabel: f.getAttribute("aria-label"), taLabel: ta.getAttribute("aria-label"), height: ta.style.height,
    // The text is all in view: the field grew to fit it, up to its 200px cap (then it scrolls).
    fits: ta.scrollHeight <= ta.clientHeight + 1 || ta.getBoundingClientRect().height >= 199,
    busy: f.getAttribute("aria-busy") === "true",
    overflow: f.scrollWidth - f.clientWidth, w: f.getBoundingClientRect().width, parentW: f.parentElement?.getBoundingClientRect().width ?? Infinity,
    // The "When the send fails" demo has maxFiles={2}; the others the default 5.
    max: ta.placeholder === "Type, then send" ? 2 : 5 };
}));
// Send is unavailable exactly when there is nothing to send, and while a send is pending.
export const prompt_send_disabled_when_empty = always(() => forms.current.every((f) => f.sendLabel !== "Send message" || f.disabled || f.sendDisabled === (f.busy || (f.text === "" && f.files === 0))));
export const prompt_has_names = always(() => forms.current.every((f) => !!f.formLabel && !!f.taLabel && !!f.sendLabel));
export const prompt_textarea_height_capped = always(() => forms.current.every((f) => !f.height || parseFloat(f.height) <= 200));
export const prompt_textarea_fits_its_text = always(eventually(() => forms.current.every((f) => f.fits)).within(1, "seconds"));
export const prompt_files_within_max = always(() => forms.current.every((f) => f.files <= f.max));
const removes = extract((s: State) => [...s.document.querySelectorAll(".ds-pi__file-remove")].map((b) => ({ label: b.getAttribute("aria-label"), w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height })));
export const prompt_remove_buttons_labelled = always(() => removes.current.every((r) => !!r.label && r.label.startsWith("Remove ")));
// A 14px icon in 2px of padding was an 18px target; Remove keeps a 24px hit strip.
export const prompt_remove_hit_area = always(() => removes.current.every((r) => r.w >= 24 && r.h >= 24));
const chips = extract((s: State) => [...s.document.querySelectorAll(".ds-pi__file")].map((c) => c.getBoundingClientRect().height));
// The name ellipsizes instead of wrapping the chip onto a second line at phone width.
export const prompt_chips_one_line = always(() => chips.current.every((h) => h <= 33));

// A declared width is the outer width and nothing inside (footer, tools) spills past the host: border-box, wrapping footer.
export const prompt_fits_its_host = always(() => forms.current.every((f) => f.overflow <= 1 && f.w <= f.parentW + 1));
