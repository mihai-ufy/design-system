import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/prompt-input");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
// Clicks, typing (paragraphs too) and keys, plus files from the picker, dropped on the field and pasted into it, at desktop
// and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/prompt-input", { files: { drop: "form.ds-pi", paste: ".ds-pi__textarea" }, paragraphs: true, widths: [1280, 600, 390] });

const forms = extract((s: State) => [...s.document.querySelectorAll("form.ds-pi")].map((f) => {
  const ta = f.querySelector("textarea") as HTMLTextAreaElement;
  const send = f.querySelector("button[type=submit]") as HTMLButtonElement;
  return { text: ta.value.trim(), files: f.querySelectorAll(".ds-pi__file").length, disabled: ta.disabled, sendDisabled: send.disabled || send.getAttribute("aria-disabled") === "true",
    sendLabel: send.getAttribute("aria-label"), formLabel: f.getAttribute("aria-label"), taLabel: ta.getAttribute("aria-label"), height: ta.style.height,
    // The text is all in view: the field grew to fit it, up to its 200px cap (then it scrolls).
    fits: ta.scrollHeight <= ta.clientHeight + 1 || ta.getBoundingClientRect().height >= 199,
    busy: f.getAttribute("aria-busy") === "true",
    // The "When the send fails" demo has maxFiles={2}; the others the default 5.
    max: ta.placeholder === "Type, then send" ? 2 : 5 };
}));
// Send is unavailable exactly when there is nothing to send, and while a send is pending.
export const prompt_send_disabled_when_empty = always(() => forms.current.every((f) => f.sendLabel !== "Send message" || f.disabled || f.sendDisabled === (f.busy || (f.text === "" && f.files === 0))));
export const prompt_has_names = always(() => forms.current.every((f) => !!f.formLabel && !!f.taLabel && !!f.sendLabel));
export const prompt_textarea_height_capped = always(() => forms.current.every((f) => !f.height || parseFloat(f.height) <= 200));
export const prompt_textarea_fits_its_text = always(eventually(() => forms.current.every((f) => f.fits)).within(1, "seconds"));
export const prompt_files_within_max = always(() => forms.current.every((f) => f.files <= f.max));
const removes = extract((s: State) => [...s.document.querySelectorAll(".ds-pi__file-remove")].map((b) => b.getAttribute("aria-label")));
export const prompt_remove_buttons_labelled = always(() => removes.current.every((l) => !!l && l.startsWith("Remove ")));
