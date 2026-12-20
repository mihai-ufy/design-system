import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/toast", { widths: [1280, 390] });
const toasts = extract((s: State) => [...s.document.querySelectorAll(".ds-toast")].map((t) => ({ role: t.getAttribute("role"), close: t.querySelector(".ds-toast__close")?.getAttribute("aria-label") ?? null, buttons: [...t.querySelectorAll("button")].every((b) => b.type === "button" && (b.textContent?.trim() || b.getAttribute("aria-label"))) })));
export const toasts_limited = always(() => toasts.current.length <= 5);
export const toast_accessible = always(() => toasts.current.every((t) => t.role !== null && t.close === "Dismiss" && t.buttons));
// The region stays inside the viewport and a toast's text breaks inside it: title and description wrap on
// their own (not by inheriting a host page's rule), and no toast scrolls sideways.
const fit = extract((s: State) => {
  const region = s.document.querySelector(".ds-toast-region")?.getBoundingClientRect();
  // The fixed region (and its scrollport) stays in the viewport: a taller stack scrolls inside the
  // capped region instead of running past the top of a short phone screen.
  const bad: string[] = [];
  if (region && (region.left < 0 || region.top < 0 || region.right > s.window.innerWidth || region.bottom > s.window.innerHeight)) bad.push("region outside viewport");
  return bad.concat([...s.document.querySelectorAll(".ds-toast")].flatMap((t) => {
    const own: string[] = [];
    if (t.scrollWidth > t.clientWidth + 1) own.push("toast scrolls sideways");
    for (const sel of [".ds-toast__title", ".ds-toast__description"]) {
      const el = t.querySelector(sel); if (!el) continue;
      if (s.window.getComputedStyle(el).overflowWrap !== "anywhere") own.push(`${sel} does not wrap`);
      if (el.scrollWidth > el.clientWidth + 1) own.push(`${sel} scrolls sideways`);
    }
    return own.length ? [`${(t.querySelector(".ds-toast__title")?.textContent ?? "").slice(0, 24)}: ${own.join(", ")}`] : [];
  }));
});
export const toasts_fit = always(() => fit.current.length === 0);
