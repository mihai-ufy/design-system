import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open) and keys anywhere, resting the pointer on controls (tooltips, hover cards), at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/ai/message", { widths: [1280, 390], hover: "button, a, [tabindex]" });
const br = extract((s: State) => [...s.document.querySelectorAll(".ds-msg__branch")].map((b) => {
  const m = (b.querySelector(".ds-msg__branch-count")?.textContent ?? "").match(/^(\d+) \/ (\d+)$/);
  const prev = b.querySelector("[aria-label='Previous version']") as HTMLButtonElement | null;
  const next = b.querySelector("[aria-label='Next version']") as HTMLButtonElement | null;
  return { i: m ? Number(m[1]) : NaN, n: m ? Number(m[2]) : NaN, prevDis: prev?.getAttribute("aria-disabled") === "true", nextDis: next?.getAttribute("aria-disabled") === "true" };
}));
export const branch_index_in_range = always(() => br.current.every((b) => b.i >= 1 && b.i <= b.n && b.n > 1));
// aria-disabled, not disabled, at the edges: the button stays focused when it runs out.
export const branch_buttons_disabled_at_edges = always(() => br.current.every((b) => b.prevDis === (b.i === 1) && b.nextDis === (b.i === b.n)));
const act = extract((s: State) => ({
  toolbars: [...s.document.querySelectorAll(".ds-msg__actions")].map((t) => t.getAttribute("role") === "toolbar" && !!t.getAttribute("aria-label")),
  btns: [...s.document.querySelectorAll(".ds-msg__actions button")].map((b) => !!b.getAttribute("aria-label")),
  arts: [...s.document.querySelectorAll("article.ds-msg")].map((a) => / message$/.test(a.getAttribute("aria-label") ?? "")),
  pressed: [...s.document.querySelectorAll(".ds-msg__actions button[aria-pressed]")].map((b) => ["true", "false"].includes(b.getAttribute("aria-pressed")!)),
}));
export const toolbars_labelled = always(() => act.current.toolbars.every(Boolean));
export const action_buttons_named = always(() => act.current.btns.every(Boolean));
export const messages_labelled = always(() => act.current.arts.every(Boolean));
export const pressed_state_is_boolean = always(() => act.current.pressed.every(Boolean));
// Blank parts draw nothing on the page: every bubble has text, every avatar a name, every toolbar a button.
const parts = extract((s: State) => ({
  contents: [...s.document.querySelectorAll(".ds-msg__content")].map((c) => (c.textContent ?? "").trim().length > 0),
  avatars: [...s.document.querySelectorAll(".ds-msg .ds-avatar")].map((a) => !!a.getAttribute("aria-label")?.trim()),
  toolbars: [...s.document.querySelectorAll(".ds-msg__actions")].map((t) => t.querySelector("button") !== null),
}));
export const no_blank_parts = always(() => parts.current.contents.every(Boolean) && parts.current.avatars.every(Boolean) && parts.current.toolbars.every(Boolean));
