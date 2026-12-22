import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/textarea", { widths: [1280, 390] });
const areas = extract((s: State) => [...s.document.querySelectorAll(".ds-textarea")].map((w) => {
  const t = w.querySelector("textarea") as HTMLTextAreaElement;
  const counter = w.querySelector("[aria-live]")?.textContent ?? null;
  const d = t.getAttribute("aria-describedby");
  const resizeClass = (t.className.match(/ds-textarea__input--(\S*)/) ?? [])[1] ?? "";
  const descEl = d ? s.document.getElementById(d) : null;
  return { len: t.value.length, counter, max: t.maxLength, labelled: !!t.labels?.length, descExists: !d || !!descEl,
    descText: descEl?.textContent ?? "", id: t.id, parentW: w.parentElement?.clientWidth ?? 0, w: w.clientWidth, taW: t.clientWidth,
    rows: t.rows, maxAttr: t.getAttribute("maxlength"), resizeClass, resize: s.window.getComputedStyle(t).resize,
    autoFit: t.style.height !== "" ? t.scrollHeight <= t.clientHeight + 1 : null };
}));
export const counter_matches_value = always(() => areas.current.every((a) => a.counter === null || a.counter === `${a.len}/${a.max}`));
export const length_within_max = always(() => areas.current.every((a) => a.max < 0 || a.len <= a.max));
export const textareas_labelled = always(() => areas.current.every((a) => a.labelled && a.descExists));
// Ids carry no whitespace (it would split aria-describedby into tokens) and described text is never blank.
export const ids_and_descriptions_clean = always(() => areas.current.every((a) => a.id.trim() && !/\s/.test(a.id) && (!a.descText || a.descText.trim().length > 0)));
// A field in a flex row gives up width instead of keeping its 20-column min-content width.
export const fields_fit_their_parent = always(eventually(() => areas.current.every((a) => a.w <= a.parentW + 1 && a.taW <= a.w + 1)).within(1, "seconds"));
// Degenerate rows / maxLength / resize never reach the DOM: a whole number of rows, a digit-only
// maxlength or none, and only the resize values the stylesheet draws, drawn as asked.
export const rows_and_maxlength_clean = always(() => areas.current.every((a) => a.rows >= 1 && (a.maxAttr === null || /^\d+$/.test(a.maxAttr))));
export const resize_classes_clean = always(() => areas.current.every((a) => ["none", "vertical", "both"].includes(a.resizeClass) && a.resize === a.resizeClass));
// An autoResize field (inline height set by the fit) grows to its text instead of keeping a scrollbar.
export const auto_resize_fits_content = always(eventually(() => areas.current.every((a) => a.autoFit === null || a.autoFit)).within(1, "seconds"));
const footers = extract((s: State) => [...s.document.querySelectorAll(".ds-textarea__footer")].map((f) => {
  const r = f.getBoundingClientRect();
  return { fits: (f as HTMLElement).scrollWidth <= (f as HTMLElement).clientWidth + 1,
    loneAtStart: f.children.length === 1 ? Math.abs(f.firstElementChild!.getBoundingClientRect().left - r.left) <= 1 : true };
}));
// A lone hint stays at the start and a long word breaks: no footer overflows its host.
export const footers_fit_and_lone_hint_stays_left = always(eventually(() => footers.current.every((f) => f.fits && f.loneAtStart)).within(1, "seconds"));
