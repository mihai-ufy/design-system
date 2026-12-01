import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/ai/chat");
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
