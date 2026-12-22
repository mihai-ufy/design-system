import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/note", { widths: [1280, 390] });
const notes = extract((s: State) => [...s.document.querySelectorAll(".ds-note")].map((n) => ({
  role: n.getAttribute("role"), danger: n.classList.contains("ds-note--danger"),
  tones: [...n.classList].filter((c) => c.startsWith("ds-note--")).map((c) => c.slice("ds-note--".length)),
  visible: (n as HTMLElement).offsetParent !== null || getComputedStyle(n).position === "fixed",
  text: (n.textContent ?? "").trim().length,
})));
export const role_matches_tone = always(() => notes.current.every((n) => n.role === (n.danger ? "alert" : "note") || n.role === "status"));
export const exactly_one_known_tone = always(() => notes.current.every((n) => n.tones.length === 1 && ["neutral", "info", "success", "warning", "danger"].includes(n.tones[0])));
export const notes_have_content = always(() => notes.current.every((n) => n.text > 0 && !!n.role?.trim()));

// A long unbreakable word must break inside the note, not push the action past its edge: the docs page now
// carries such a note with a trailing button, at 1280px and 390px, plus a 160px-host note whose action wraps
// below the body instead of crushing it.
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-note")].map((n) => {
  const r = n.getBoundingClientRect(), a = n.querySelector(".ds-note__action")?.getBoundingClientRect();
  const b = n.querySelector(".ds-note__body")?.getBoundingClientRect();
  const parent = n.parentElement?.getBoundingClientRect();
  return { fits: n.scrollWidth <= n.clientWidth + 1, actionInside: !a || a.right <= r.right + 1, actionLeftOfEdge: !a || a.left >= r.left,
    fitsHost: !parent || r.width <= parent.width + 1, bodyWidth: b?.width ?? 0 };
}));
export const notes_fit_inside_themselves = always(() => fits.current.every((f) => f.fits && f.actionInside && f.actionLeftOfEdge));
export const notes_fit_their_host_and_body_not_crushed = always(() => fits.current.every((f) => f.fitsHost && f.bodyWidth >= 40));
