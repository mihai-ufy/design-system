import { actions, always, eventually, extract, registerCustomAction, type Tree } from "@antithesishq/bombadil";
import type { ActionTemplate, State } from "@antithesishq/bombadil/browser";
import { defaultActions as base } from "@antithesishq/bombadil/browser/defaults";
import { pageProperties } from "../shared.ts";
export * from "../page.ts";
export const { page_never_blank } = pageProperties("/components/carousel");

// Note: Bombadil starts Chrome with --disable-smooth-scrolling, so scrolls are instant; mid-animation
// behaviour (rapid clicks, resizes while scrolling) is only exercised with BOMBADIL_SMOOTH=1 (see run.mjs).

// Instruments the page once, then reads each carousel. In-page bookkeeping:
// - a rAF loop proves the page is rendering; every carousel remembers its last scroll and last input;
// - a model of prev/next input: each click on a button, or arrow key on the viewport/buttons, should
//   move one viewport on from where the previous one was heading (clamped). Pointer, wheel, focus
//   moving into the viewport or a slide, or a viewport resize make the expectation unknown. Once
//   settled, a mismatch is a miss;
// - focusout counts carousel buttons that lost focus because they became disabled.
const cs = extract((s: State) => {
  if (s.window.location.hash !== "#/components/carousel") return [];
  const w = s.window as any, d = s.document;
  const vp = (c: Element) => c.querySelector(".ds-carousel__viewport") as HTMLElement;
  const vert = (c: Element) => c.getAttribute("data-orientation") === "vertical";
  const geo = (c: Element) => {
    const v = vp(c), y = vert(c);
    const item = (v.querySelector(".ds-carousel__item") as HTMLElement | null)?.[y ? "offsetHeight" : "offsetWidth"] || 1;
    const pos = Math.abs(y ? v.scrollTop : v.scrollLeft), max = y ? v.scrollHeight - v.clientHeight : v.scrollWidth - v.clientWidth;
    return { pos, max, idx: Math.round(pos / item), last: Math.round(max / item), perView: Math.round((y ? v.clientHeight : v.clientWidth) / item) };
  };
  if (!w.__car) {
    const car = w.__car = { dropped: 0, lost: [] as string[], slides: {} as Record<string, number>, frame: 0 };
    const tick = () => { car.frame = performance.now(); requestAnimationFrame(tick); };
    tick();
    const step = (c: any, dir: number, why: string) => {
      const g = geo(c);
      c.__carInput = performance.now();
      c.__carWant = c.__carWant === null ? null : Math.min(g.last, Math.max(0, (c.__carWant ?? g.idx) + dir * g.perView));
      c.__carWhy = (c.__carWhy ?? `from ${g.idx}:`) + ` ${why}`;
      c.__carDir = getComputedStyle(c).direction;
    };
    const unknown = (e: Event) => {
      const c = (e.target as Element).closest?.(".ds-carousel") as any;
      if (c && e.target !== vp(c) && !(e.target as Element).closest(".ds-carousel__btn")) { c.__carWant = null; c.__carInput = performance.now(); }
    };
    d.addEventListener("click", (e) => {
      const b = (e.target as Element).closest?.(".ds-carousel__btn") as HTMLButtonElement | null;
      const prev = b?.matches(".ds-carousel__btn--prev");
      if (b && !b.disabled) step(b.closest(".ds-carousel"), prev ? -1 : 1, prev ? "prev" : "next");
    }, true);
    d.addEventListener("keydown", (e) => {
      const c = (e.target as Element).closest?.(".ds-carousel") as any;
      if (!c) return;
      if (e.target !== vp(c) && !(e.target as Element).matches(".ds-carousel__btn")) return unknown(e);
      const rtl = getComputedStyle(c).direction === "rtl";
      const keys = vert(c) ? ["ArrowUp", "ArrowDown"] : rtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
      if (keys.includes(e.key)) step(c, keys.indexOf(e.key) ? 1 : -1, e.key);
      else if (["Home", "End", "PageUp", "PageDown"].includes(e.key)) { c.__carWant = null; c.__carInput = performance.now(); }
    }, true);
    for (const t of ["pointerdown", "wheel"]) d.addEventListener(t, unknown, true);
    // focusing the viewport itself (without preventScroll) cancels Chrome's in-flight smooth scroll
    d.addEventListener("focusin", (e) => {
      const c = (e.target as Element).closest?.(".ds-carousel") as any;
      if (c && !(e.target as Element).closest(".ds-carousel__btn")) { c.__carWant = null; c.__carInput = performance.now(); }
    }, true);
    d.addEventListener("focusout", (e) => {
      const t = e.target as HTMLButtonElement;
      if (t.matches?.(".ds-carousel__btn") && t.disabled && !e.relatedTarget) car.dropped++;
    }, true);
    d.addEventListener("scroll", (e) => {
      const c = (e.target as Element).closest?.(".ds-carousel") as any;
      if (c) c.__carScrolled = performance.now();
    }, true);
  }
  const now = performance.now();
  return [...d.querySelectorAll(".ds-carousel")].map((c: any) => {
    const v = vp(c), y = vert(c), g = geo(c);
    // a resized (or hidden and shown again) viewport also makes the expectation unknown
    if (!c.__carRO) (c.__carRO = new ResizeObserver(() => { c.__carWant = null; c.__carInput = performance.now(); })).observe(v);
    const prev = c.querySelector(".ds-carousel__btn--prev") as HTMLButtonElement;
    const next = c.querySelector(".ds-carousel__btn--next") as HTMLButtonElement;
    const label = c.getAttribute("aria-label") ?? "";
    const items = [...v.querySelectorAll(":scope > .ds-carousel__item")];
    const edge = (r: DOMRect) => (y ? r.top : r.left), ve = edge(v.getBoundingClientRect());
    const at = (b: HTMLButtonElement) => {
      const r = b.getBoundingClientRect(), x = r.x + r.width / 2, yy = r.y + r.height / 2;
      return !b.disabled && x > 0 && yy > 0 && x < s.window.innerWidth && yy < s.window.innerHeight ? { x, y: yy } : null;
    };
    // rendering, and no scroll event or carousel input for 500ms: smooth scrolling and snapping are over
    const settled = now - w.__car.frame < 100 && now - Math.max(c.__carScrolled ?? 0, c.__carInput ?? 0) > 500;
    if (settled && c.__carWant !== undefined) {
      // (flipping the page direction mid-scroll mirrors where the scroll ends: not counted)
      if (c.__carWant !== null && c.__carWant !== g.idx && c.__carDir === getComputedStyle(c).direction) w.__car.lost.push(`${label}: ${c.__carWhy} -> ${g.idx}, want ${c.__carWant}`);
      c.__carWant = c.__carWhy = undefined;
    }
    return {
      label, vert: y, settled, ...g,
      aria: c.getAttribute("role") === "region" && c.getAttribute("aria-roledescription") === "carousel" && !!label
        && items.every((i) => i.getAttribute("role") === "group" && i.getAttribute("aria-roledescription") === "slide")
        && prev.getAttribute("aria-label") === "Previous slide" && next.getAttribute("aria-label") === "Next slide",
      // Only a stylesheet orientation, and the buttons anchored by it (horizontal: centred vertically;
      // vertical: prev from the top, next from the bottom, neither over-constrained by the base top: 50%).
      orientKnown: (y ? c.className.includes("ds-carousel--vertical") : c.className.includes("ds-carousel--horizontal"))
        && c.getAttribute("data-orientation") === (y ? "vertical" : "horizontal")
        && ![...c.classList].some((cl) => cl.startsWith("ds-carousel--") && cl !== `ds-carousel--${y ? "vertical" : "horizontal"}`),
      btnsAnchored: (() => {
        // By rect, not computed top/bottom: Chrome resolves those to used values for absolute buttons,
        // so an over-constrained vertical Next (top: 50% winning over bottom) only shows as sitting inside.
        const root = c.getBoundingClientRect(), pr = prev.getBoundingClientRect(), nr = next.getBoundingClientRect();
        const centred = (r: DOMRect) => Math.abs(r.top + r.height / 2 - (root.top + root.height / 2)) <= 1;
        const centredX = (r: DOMRect) => Math.abs(r.left + r.width / 2 - (root.left + root.width / 2)) <= 1;
        return getComputedStyle(prev).position === "absolute" && getComputedStyle(next).position === "absolute"
          && (y ? pr.bottom <= root.top + 1 && nr.top >= root.bottom - 1 && centredX(pr) && centredX(nr)
                 : centred(pr) && centred(nr));
      })(),
      slides: items.length,
      // No slide's content spills past its own box (a long unbreakable word used to reach over the next slide).
      fits: items.every((i) => (i as HTMLElement).scrollWidth <= (i as HTMLElement).clientWidth + 1 && (i as HTMLElement).scrollHeight <= (i as HTMLElement).clientHeight + 1),
      firstSlides: (w.__car.slides[label] ??= items.length) as number,
      // disabled or aria-disabled (the latter keeps focus on the button)
      prevDis: prev.disabled || prev.getAttribute("aria-disabled") === "true",
      nextDis: next.disabled || next.getAttribute("aria-disabled") === "true",
      // a slide's leading edge lines up with the viewport's (or it is clamped at the end)
      snapped: g.max - g.pos <= 2 || items.some((i) => Math.abs(edge(i.getBoundingClientRect()) - ve) <= 2),
      btns: { prev: at(prev), next: at(next) },
    };
  });
});
// focus drops and missed steps since the previous state
const since = extract((s: State) => {
  const car = (s.window as any).__car;
  const out = { dropped: car?.dropped ?? 0, lost: (car?.lost ?? []) as string[] };
  if (car) { car.dropped = 0; car.lost = []; }
  return out;
});
const onPage = extract((s: State) => s.window.location.hash === "#/components/carousel");
const focusIn = extract((s: State) => !!s.document.activeElement?.closest(".ds-carousel"));

export const carousel_aria = always(() => cs.current.every((c) => c.aria));
export const carousel_orientation_and_buttons_are_well_formed = always(() => cs.current.every((c) => c.orientKnown && c.btnsAnchored));
export const carousel_slides_fit_inside_their_slide = always(() => cs.current.every((c) => c.fits));
export const carousel_slide_count_constant = always(() => cs.current.every((c) => c.slides === c.firstSlides));
export const carousel_buttons_match_position = always(() => cs.current.every((c) =>
  !c.settled || (c.prevDis === c.pos <= 2 && c.nextDis === c.pos >= c.max - 2)));
export const carousel_rests_on_slide = always(() => cs.current.every((c) => !c.settled || c.snapped));
export const carousel_eventually_snaps = always(eventually(() => cs.current.every((c) => c.snapped)).within(3, "seconds"));
export const carousel_keeps_focus = always(() => since.current.dropped === 0);
export const carousel_every_step_counts = always(() => since.current.lost.length === 0);

// Presses prev/next (focus + click) or an arrow key (keydown on the viewport) `n` times, `gap` ms apart.
const burst = registerCustomAction("carouselBurst", async (label: string, how: string, n: number, gap: number) => {
  const c = (globalThis as any).document.querySelector(`.ds-carousel[aria-label="${label}"]`) as HTMLElement | null;
  const v = c?.querySelector(".ds-carousel__viewport") as HTMLElement | null;
  const btn = c?.querySelector(`.ds-carousel__btn--${how}`) as HTMLButtonElement | null;
  for (let k = 0; v && k < n; k++) {
    if (btn) { btn.focus(); btn.click(); }
    else { v.focus(); v.dispatchEvent(new KeyboardEvent("keydown", { key: how, bubbles: true, cancelable: true })); }
    if (gap) await new Promise((r) => setTimeout(r, gap));
  }
}) as (...a: [string, string, number, number]) => ActionTemplate;
const focus = registerCustomAction("carouselFocus", async (label: string) => {
  (globalThis as any).document.querySelector(`.ds-carousel[aria-label="${label}"] .ds-carousel__viewport`)?.focus();
}) as (label: string) => ActionTemplate;
const home = registerCustomAction("carouselPage", async () => {
  (globalThis as any).location.hash = "#/components/carousel";
}) as () => ActionTemplate;

// The last action, if it was a click on a carousel prev/next button.
const lastBtnClick = extract((s: State) => {
  const a = s.lastAction;
  return a && typeof a === "object" && "Click" in a && / slide$/.test(a.Click.fingerprint.accessibleName ?? "") ? a : null;
});
// Default actions minus link clicks (stay on this page), held back right after a prev/next click so
// that click is likely repeated.
export const defaultActions = base.filter((a) => !(typeof a === "object" && "Click" in a && a.Click.fingerprint.tag === "a"))
  .when(() => !lastBtnClick.current);
const pick = (weight: number, as: ActionTemplate[]): [number, Tree<ActionTemplate>] => [weight, { branches: as.map((value) => [1, { value }]) }];
const fingerprint = (accessibleName: string) => ({ tag: "button", accessibleName, inputType: "button",
  testId: null, id: null, role: null, href: null, nameAttr: null, placeholder: null, textContent: null, structuralPath: null });
// Biased toward the carousels: real clicks on prev/next, often repeated (Bombadil acts every ~30-50ms,
// so repeats are rapid clicks), timed bursts, focusing a viewport, arrow keys / Tab while focused, resizes.
export const carousel_actions = actions(() => {
  if (!onPage.current) return [home()];
  const clicks: ActionTemplate[] = [], bursts: ActionTemplate[] = [], focuses: ActionTemplate[] = [];
  for (const { label, vert, btns } of cs.current) {
    focuses.push(focus(label));
    if (btns.prev) clicks.push({ Click: { point: btns.prev, fingerprint: fingerprint("Previous slide") } });
    if (btns.next) clicks.push({ Click: { point: btns.next, fingerprint: fingerprint("Next slide") } });
    for (const how of ["prev", "next", ...(vert ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"])])
      for (const [n, gap] of [[2, 0], [3, 50], [3, 150], [2, 400]]) bursts.push(burst(label, how, n, gap));
  }
  const viewports = [1024, 800, 600, 390].map((width): ActionTemplate => ({ SetViewport: { width, height: 768 } }));
  const branches = [pick(2, bursts), pick(1, focuses), pick(1, viewports)];
  if (clicks.length) branches.push(pick(5, clicks));
  if (lastBtnClick.current) branches.push(pick(12, [lastBtnClick.current as ActionTemplate]));
  if (focusIn.current) branches.push(pick(3, [37, 38, 39, 40, 9].map((code): ActionTemplate => ({ PressKey: { code } }))));
  return { branches };
});
