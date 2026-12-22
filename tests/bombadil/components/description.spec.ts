import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere and hovering the hints, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/description", { widths: [1280, 390], hover: ".ds-description__hint" });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-description")].map((d) => {
  const title = d.querySelector(".ds-description__title")?.textContent?.trim() ?? "";
  return {
    title,
    hasContent: !!d.querySelector(".ds-description__content"),
    hints: [...d.querySelectorAll<HTMLElement>(".ds-description__hint")].map((h) => {
      // Its accessible name: aria-labelledby names itself (its aria-label) and the title.
      const name = (h.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean)
        .map((id) => { const e = s.document.getElementById(id); return e === h ? h.getAttribute("aria-label") : e?.textContent?.trim(); })
        .join(" ");
      const r = h.getBoundingClientRect();
      return { button: h.tagName === "BUTTON" && h.getAttribute("type") === "button", name, size: [r.width, r.height] };
    }),
  };
}));
export const has_title_and_content = always(() => items.current.every((d) => d.title.length > 0 && d.hasContent));
// The hint is a real button (Enter, Space and a tap press it) named after its title, so a page of hints doesn't read as
// a row of identical "More information" buttons.
export const hint_is_a_named_button = always(() => items.current.every((d) => d.hints.every((h) => h.button && h.name === `More information ${d.title}`)));
// WCAG 2.5.8: a 24px target, though the icon is 16px.
export const hint_target_24px = always(() => items.current.every((d) => d.hints.every((h) => h.size[0] === 0 || (h.size[0] >= 24 && h.size[1] >= 24))));

// The title row and content break long unbreakable words inside a narrow host, and the hint's 24px box stays
// inside its host: its inline-end margin used to be -4px, so the button's right edge sat 4px past the root
// (scrollWidth past clientWidth) on every hinted demo, wide or narrow.
const overflow = extract((s: State) => [...s.document.querySelectorAll(".ds-description")].flatMap((d) => {
  const r = d.getBoundingClientRect(); const out: string[] = [];
  if (d.scrollWidth > d.clientWidth) out.push(`a Description overflows itself (${d.scrollWidth} > ${d.clientWidth})`);
  for (const sel of [".ds-description__title", ".ds-description__content", ".ds-description__hint"]) {
    const e = d.querySelector(sel); if (!e) continue;
    const b = e.getBoundingClientRect();
    if (b.left < r.left - 0.5 || b.right > r.right + 0.5) out.push(`its ${sel.slice(2)} sits ${Math.round(b.left - r.left)}..${Math.round(b.right - r.right)}px against the host`);
  }
  return out;
}));
export const fits_its_host = always(() => overflow.current.length === 0);

// A press (click, tap, Enter or Space) on a hint that is not showing shows it: it is a toggletip, the only way touch
// screens can read the hint. It used to be a plain tooltip, which a click closes, so pressing the "?" showed nothing.
const missed = extract((s: State) => {
  const w = s.window as any;
  if (!w.__dsHintPress) {
    w.__dsHintPress = { missed: [] as string[] };
    const shown = (h: Element) => !!h.closest(".ds-tooltip-trigger")?.hasAttribute("data-expanded");
    // Capture on window: runs before the component's own (delegated) click handlers.
    w.addEventListener("click", (e: MouseEvent) => {
      const h = e.target instanceof Element ? e.target.closest(".ds-description__hint") : null;
      if (!h || shown(h)) return;
      const title = h.closest(".ds-description__title")?.textContent?.trim();
      setTimeout(() => { if (h.isConnected && !shown(h)) w.__dsHintPress.missed.push(`a ${e.detail ? "click" : "key press"} on the hint of "${title}" did not show it`); });
    }, true);
  }
  const out = w.__dsHintPress.missed as string[];
  w.__dsHintPress.missed = [];
  return out;
});
export const pressing_a_hint_shows_it = always(() => missed.current.length === 0);
