import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { controlsNamed, exploreActions, focusNotDropped, idRefsResolve, layerProperties, pageProperties } from "../shared.ts";
export { noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections, noConsoleErrors } from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/chat");
export const focus_not_dropped = focusNotDropped();
export const id_refs_resolve = idRefsResolve();
export const controls_named = controlsNamed();
export const { layers_inside_the_window, tooltip_next_to_its_trigger, tooltip_closes_without_its_trigger, escape_closes_tooltips, no_leftover_lock } = layerProperties();
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, paragraphs typed into the text fields, at desktop and phone widths.
export const { defaultActions, page_actions } = exploreActions("#/ai/chat", { widths: [1280, 390], paragraphs: true });
const chat = extract((s: State) => ({
  logs: [...s.document.querySelectorAll(".ds-chat [role=log]")].map((l) => (l.getAttribute("aria-label") ?? "").length > 0),
  jumpBtns: [...s.document.querySelectorAll(".ds-chat__jump")].map((b) => (b.getAttribute("aria-label") ?? "").length > 0),
  arts: [...s.document.querySelectorAll("article.ds-chat-msg")].map((a) => (a.getAttribute("aria-label") ?? "")),
  inputs: [...s.document.querySelectorAll(".ds-chat-input")].map((f) => {
    const ta = f.querySelector("textarea") as HTMLTextAreaElement; const btn = f.querySelector("button[type=submit]") as HTMLButtonElement | null;
    return { label: ta.getAttribute("aria-label"), sendDisabled: btn ? btn.disabled : null, empty: ta.value.trim().length === 0 };
  }),
}));
export const log_is_labelled = always(() => chat.current.logs.every(Boolean));
export const jump_button_is_labelled = always(() => chat.current.jumpBtns.every(Boolean));
export const messages_are_labelled = always(() => chat.current.arts.every((a) => / message$/.test(a)));
export const composer_is_labelled = always(() => chat.current.inputs.every((i) => !!i.label));
export const send_disabled_iff_empty = always(() => chat.current.inputs.every((i) => i.sendDisabled === null || i.sendDisabled === i.empty));

const threads = extract((s: State) => [...s.document.querySelectorAll(".ds-chat")].map((c) => {
  const v = c.querySelector(".ds-chat__viewport") as HTMLElement;
  const ta = c.querySelector(".ds-chat-input__field") as HTMLTextAreaElement | null;
  return {
    // Further from the bottom than the default 32px threshold.
    away: v.scrollHeight - v.scrollTop - v.clientHeight > 32,
    jump: !!c.querySelector(".ds-chat__jump"),
    // The draft is all in view: the field grew to fit it, up to its 160px cap (then it scrolls).
    fits: !ta || ta.scrollHeight <= ta.clientHeight + 1 || ta.getBoundingClientRect().height >= 159,
  };
}));
/** Holds within a second (smooth scrolling, a resize settling). */
const settles = (p: () => boolean) => always(eventually(p).within(1, "seconds"));
export const jump_button_iff_away_from_latest = settles(() => threads.current.every((t) => t.jump === t.away));
export const chat_input_fits_its_text = settles(() => threads.current.every((t) => t.fits));
