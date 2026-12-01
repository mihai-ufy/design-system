import { For, createSignal, onCleanup, onSettled } from "solid-js";
import { Button, Slider, Select, Toaster } from "../../../index";
import {
  ACCENTS, BASES, FONTS, PRESETS, DEFAULT_THEME, applyTheme, randomTheme, loadTheme, saveTheme, themeToCss, resetTheme,
  type ThemeConfig,
} from "../../../theme/theme";
import { EXAMPLES } from "./Examples";
import "./Create.css";

const FRAME_W = 360, GAP = 40, COLS = 4, MIN_K = 0.1, MAX_K = 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

interface Item { id: number; ex: number; pos: () => { x: number; y: number }; setPos: (p: { x: number; y: number }) => void }
let nextId = 0;
const makeItem = (ex: number): Item => {
  const [pos, setPos] = createSignal({ x: 0, y: 0 });
  return { id: nextId++, ex, pos, setPos };
};
const shuffled = () => EXAMPLES.map((_, i) => i).sort(() => Math.random() - 0.5);

export default function CreatePage() {
  const [theme, setTheme] = createSignal<ThemeConfig>(loadTheme());
  const [copied, setCopied] = createSignal(false);
  const update = (patch: Partial<ThemeConfig>) => {
    const next = { ...theme(), ...patch };
    setTheme(next);
    applyTheme(next);
    saveTheme(next);
  };
  applyTheme(theme());
  // Leaving the page restores the stock theme so other docs pages are unaffected.
  onCleanup(resetTheme);

  const [items, setItems] = createSignal<Item[]>(shuffled().map(makeItem));
  const [view, setView] = createSignal({ x: 40, y: 40, k: 0.8 });
  const [panning, setPanning] = createSignal(false);
  const [dragId, setDragId] = createSignal<number | null>(null);
  let canvas!: HTMLDivElement;
  let world!: HTMLDivElement;

  const heightOf = (id: number) => world.querySelector<HTMLElement>(`[data-frame="${id}"]`)?.offsetHeight ?? 300;
  // Pack frames into columns, shortest column first, using measured heights.
  const layout = () => {
    const heights = Array(COLS).fill(0);
    for (const it of items()) {
      const c = heights.indexOf(Math.min(...heights));
      it.setPos({ x: c * (FRAME_W + GAP), y: heights[c] });
      heights[c] += heightOf(it.id) + GAP;
    }
    // Return extents directly: signal writes are not readable until the batch flushes.
    return { w: Math.min(COLS, items().length) * (FRAME_W + GAP) - GAP, h: Math.max(...heights) - GAP };
  };
  const fitTo = (w: number, h: number) => {
    const r = canvas.getBoundingClientRect();
    const k = clamp(Math.min((r.width - 80) / w, (r.height - 80) / h), MIN_K, 1);
    setView({ k, x: (r.width - w * k) / 2, y: 40 });
  };
  const fit = () => {
    let w = 0, h = 0;
    for (const it of items()) { const p = it.pos(); w = Math.max(w, p.x + FRAME_W); h = Math.max(h, p.y + heightOf(it.id)); }
    fitTo(w, h);
  };
  const relayoutSoon = (andFit = false) => requestAnimationFrame(() => { const e = layout(); if (andFit) fitTo(e.w, e.h); });
  const refresh = () => { setItems(shuffled().map(makeItem)); relayoutSoon(true); };
  const more = () => { setItems([...items(), ...shuffled().map(makeItem)]); relayoutSoon(true); };

  const zoomAt = (factor: number, cx: number, cy: number) => {
    const v = view();
    const k = clamp(v.k * factor, MIN_K, MAX_K);
    const f = k / v.k;
    setView({ k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f });
  };
  const zoomCenter = (factor: number) => { const r = canvas.getBoundingClientRect(); zoomAt(factor, r.width / 2, r.height / 2); };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    else { const v = view(); setView({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }); }
  };
  onSettled(() => {
    canvas.addEventListener("wheel", onWheel, { passive: false });
    relayoutSoon(true);
    return () => canvas.removeEventListener("wheel", onWheel);
  });

  // Drag the background to pan.
  const onCanvasDown = (e: PointerEvent) => {
    if (e.button !== 0 || (e.target !== canvas && e.target !== world)) return;
    const sx = e.clientX, sy = e.clientY, v0 = view();
    canvas.setPointerCapture(e.pointerId);
    setPanning(true);
    const move = (m: PointerEvent) => setView({ ...v0, x: v0.x + m.clientX - sx, y: v0.y + m.clientY - sy });
    const up = () => { setPanning(false); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); };
    canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  };
  // Drag a frame by its title bar; deltas are divided by zoom.
  const onFrameDown = (it: Item, e: PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const bar = e.currentTarget as HTMLElement;
    const sx = e.clientX, sy = e.clientY, p0 = it.pos(), k = view().k;
    bar.setPointerCapture(e.pointerId);
    setDragId(it.id);
    const move = (m: PointerEvent) => it.setPos({ x: p0.x + (m.clientX - sx) / k, y: p0.y + (m.clientY - sy) / k });
    const up = () => { setDragId(null); bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); bar.removeEventListener("pointercancel", up); };
    bar.addEventListener("pointermove", move); bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
  };

  const css = () => themeToCss(theme());
  const copy = async () => {
    try { await navigator.clipboard.writeText(css()); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  return (
    <div class="create">
      <aside class="create-panel" aria-label="Theme customizer">
        <header class="create-panel__head">
          <h1 class="create-panel__title">Create</h1>
          <p class="create-panel__lead">Pick a look. Every example on the canvas updates live.</p>
        </header>
        <div class="create-panel__body">

        <section class="create-group">
          <h2 class="create-group__title">Presets</h2>
          <div class="create-chips">
            <For each={PRESETS}>{(p) => <button type="button" class="create-chip" onClick={() => update(p.theme)}>{p.name}</button>}</For>
            <button type="button" class="create-chip create-chip--random" onClick={() => update(randomTheme())}><span aria-hidden="true">🎲 </span>Random</button>
          </div>
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Base color</h2>
          <div class="create-chips">
            <For each={BASES}>{(b) => (
              <button type="button" class="create-chip" aria-pressed={theme().base === b.name ? "true" : "false"} onClick={() => update({ base: b.name })}>{b.name}</button>
            )}</For>
          </div>
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Accent</h2>
          <div class="create-swatches">
            <For each={ACCENTS}>{(a) => (
              <button type="button" class="create-swatch" title={a.name} aria-label={a.name} aria-pressed={theme().accent === a.value ? "true" : "false"}
                style={{ background: a.value }} onClick={() => update({ accent: a.value })} />
            )}</For>
            <label class="create-custom" title="Custom color">
              <input type="color" value={theme().accent} aria-label="Custom accent color" onInput={(e) => update({ accent: e.currentTarget.value })} />
            </label>
          </div>
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Radius</h2>
          <Slider label="Corner radius" showValue min={0} max={20} step={1} value={theme().radius} format={(v) => `${v}px`} onChange={(v) => update({ radius: v })} />
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Shadow</h2>
          <Slider label="Elevation" showValue min={0} max={2} step={0.2} value={theme().shadow} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => update({ shadow: v })} />
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Font</h2>
          {/* Option values are names, not CSS stacks: Kobalte puts values into a CSS attribute selector, and the quotes in a font stack break it. */}
          <Select label="Font family" value={FONTS.find((f) => f.value === theme().font)?.name} options={FONTS.map((f) => ({ value: f.name, label: f.name }))}
            onChange={(v) => { const f = FONTS.find((x) => x.name === v); if (f) update({ font: f.value }); }} />
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Export</h2>
          <pre class="create-css" tabindex="0" aria-label="Generated CSS"><code>{css()}</code></pre>
          <p class="create-hint">Paste into a stylesheet loaded after the library CSS.</p>
        </section>
        </div>

        <footer class="create-panel__foot">
          <Button size="sm" onClick={copy}>{copied() ? "Copied" : "Copy CSS"}</Button>
          <Button size="sm" variant="ghost" onClick={() => update(DEFAULT_THEME)}>Reset</Button>
          <span class="create-sr" role="status" aria-live="polite">{copied() ? "CSS copied to clipboard" : ""}</span>
        </footer>
      </aside>


      <div ref={canvas} class={panning() ? "create-canvas create-canvas--panning" : "create-canvas"} onPointerDown={onCanvasDown}>
        <Toaster />
        <div ref={world} class="create-world" style={{ transform: `translate(${view().x}px, ${view().y}px) scale(${view().k})` }}>
          <For each={items()}>{(it) => {
            const ex = EXAMPLES[it.ex];
            return (
              <div data-frame={it.id} class={dragId() === it.id ? "create-frame create-frame--drag" : "create-frame"}
                style={{ transform: `translate(${it.pos().x}px, ${it.pos().y}px)` }}>
                <div class="create-frame__bar" onPointerDown={(e) => onFrameDown(it, e)}>⠿ {ex.title}</div>
                <div class={`create-frame__card create-frame__card--${ex.padding}`}>{ex.render()}</div>
              </div>
            );
          }}</For>
        </div>
        <div class="create-toolbar__hint">Drag the background to pan · Ctrl/⌘ + scroll to zoom · Drag a title to move</div>
        <div class="create-toolbar" onPointerDown={(e) => e.stopPropagation()}>
          <Button size="sm" variant="ghost" aria-label="Zoom out" onClick={() => zoomCenter(1 / 1.25)}>−</Button>
          <span class="create-toolbar__zoom" aria-live="polite">{Math.round(view().k * 100)}%</span>
          <Button size="sm" variant="ghost" aria-label="Zoom in" onClick={() => zoomCenter(1.25)}>+</Button>
          <Button size="sm" variant="ghost" onClick={fit}>Fit</Button>
          <Button size="sm" variant="ghost" onClick={() => relayoutSoon()}>Tidy</Button>
          <Button size="sm" variant="secondary" onClick={refresh}>↻ Refresh</Button>
          <Button size="sm" onClick={more}>+ More</Button>
        </div>
      </div>
    </div>
  );
}
