import { For, createSignal, onCleanup, untrack } from "solid-js";
import { Button, Slider, Select, Toaster } from "../../../index";
import {
  ACCENTS, BASES, FONTS, PRESETS, DEFAULT_THEME, applyTheme, randomTheme, loadTheme, saveTheme, themeToCss, resetTheme,
  type ThemeConfig,
} from "../../../theme/theme";
import { EXAMPLES } from "./Examples";
import "./Create.css";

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
  untrack(() => applyTheme(theme()));
  // Leaving the page restores the stock theme so other docs pages are unaffected.
  onCleanup(resetTheme);

  const [order, setOrder] = createSignal<number[]>(shuffled());

  const css = () => themeToCss(theme());
  const copy = async () => {
    try { await navigator.clipboard.writeText(css()); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  return (
    <div class="create">
      <main class="create-preview" aria-label="Preview">
        <Toaster />
        <header class="create-preview__bar">
          <span class="create-preview__title">Preview</span>
          <Button size="sm" variant="secondary" onClick={() => setOrder(shuffled())}>↻ Shuffle</Button>
        </header>
        <div class="create-preview__scroll">
          <div class="create-grid">
            <For each={order()}>{(i) => {
              const ex = EXAMPLES[i];
              return (
                <section class="create-frame">
                  <div class="create-frame__bar">{ex.title}</div>
                  <div class={`create-frame__card create-frame__card--${ex.padding}`}>{ex.render()}</div>
                </section>
              );
            }}</For>
          </div>
        </div>
      </main>
      <aside class="create-panel" aria-label="Theme customizer">
        <header class="create-panel__head">
          <h1 class="create-panel__title">Create</h1>
          <p class="create-panel__lead">Pick a look. Every example in the preview updates live.</p>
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
          <pre class="create-css" dir="ltr" tabindex="0" aria-label="Generated CSS"><code>{css()}</code></pre>
          <p class="create-hint">Paste into a stylesheet loaded after the library CSS.</p>
        </section>
        </div>

        <footer class="create-panel__foot">
          <Button size="sm" onClick={copy}>{copied() ? "Copied" : "Copy CSS"}</Button>
          <Button size="sm" variant="ghost" onClick={() => update(DEFAULT_THEME)}>Reset</Button>
          <span class="create-sr" role="status" aria-live="polite">{copied() ? "CSS copied to clipboard" : ""}</span>
        </footer>
      </aside>
    </div>
  );
}
