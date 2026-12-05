import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/note", { widths: [1280, 390] });
const notes = extract((s: State) => [...s.document.querySelectorAll(".ds-note")].map((n) => ({
  role: n.getAttribute("role"), danger: n.classList.contains("ds-note--danger"),
  tone: [...n.classList].filter((c) => c.startsWith("ds-note--")).length,
  visible: (n as HTMLElement).offsetParent !== null || getComputedStyle(n).position === "fixed",
  text: (n.textContent ?? "").trim().length,
})));
export const role_matches_tone = always(() => notes.current.every((n) => n.role === (n.danger ? "alert" : "note") || n.role === "status"));
export const exactly_one_tone = always(() => notes.current.every((n) => n.tone === 1));
export const notes_have_content = always(() => notes.current.every((n) => n.text > 0));
