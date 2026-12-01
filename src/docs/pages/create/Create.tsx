import { For, Show, createSignal, onCleanup, untrack } from "solid-js";
import {
  Button, Card, CodeBlock, Icon, IconProvider, ICON_LIBRARIES, DEFAULT_ICON_LIBRARY, Slider, Select, Text, Toaster, Toggle, ToggleGroup,
  type IconName, type IconSet,
} from "../../../index";
import { iconLibrary, iconLibraryId, setIconLibrary } from "../../iconLibrary";
import {
  ACCENTS, BASES, FONTS, PRESETS, DEFAULT_THEME, applyTheme, randomTheme, loadTheme, saveTheme, themeToCss, resetTheme,
  type ThemeConfig,
} from "../../../theme/theme";
import { EXAMPLES } from "./Examples";
import "./Create.css";

const shuffled = () => EXAMPLES.map((_, i) => i).sort(() => Math.random() - 0.5);

/** Glyphs shown on each icon-library card: a mix of outline, detail and fill-prone shapes so the styles read apart. */
const ICON_PREVIEW: IconName[] = ["search", "house", "bell", "settings", "heart"];
/** Presets also carry an icon library that suits their mood. */
const PRESET_ICONS: Record<string, string> = { Default: "lucide", Ocean: "tabler", Forest: "phosphor", Sunset: "hugeicons", Mono: "remix", Editorial: "phosphor" };

/** The code users paste into their app to draw with the chosen library. */
function iconSetup(id: string): string {
  if (id === DEFAULT_ICON_LIBRARY) {
    return `// Lucide is the default icon set: no provider needed.
import { Icon } from "design-system";

<Icon name="search" />`;
  }
  return `import { IconProvider } from "design-system";
import { ${id} } from "design-system/icons/${id}";

<IconProvider set={${id}}>
  <App />
</IconProvider>`;
}

export default function CreatePage() {
  const [theme, setTheme] = createSignal<ThemeConfig>(loadTheme());
  const [copied, setCopied] = createSignal<"" | "css" | "icons">("");
  // Each library card previews its glyphs in that library, so load every set (non-Lucide sets are lazy chunks).
  const [sets, setSets] = createSignal<Record<string, IconSet>>({});
  for (const lib of ICON_LIBRARIES) lib.load().then((s) => setSets((prev) => ({ ...prev, [lib.id]: s })), () => {});
  const update = (patch: Partial<ThemeConfig>) => {
    const next = { ...theme(), ...patch };
    setTheme(next);
    applyTheme(next);
    saveTheme(next);
  };
  untrack(() => applyTheme(theme()));
  // Leaving the page restores the stock theme so other docs pages are unaffected.
  // The icon library is deliberately kept: it is a docs-wide preference (Blocks and the Icons page use it too).
  onCleanup(resetTheme);

  const [order, setOrder] = createSignal<number[]>(shuffled());

  const css = () => themeToCss(theme());
  const icons = () => iconSetup(iconLibraryId());
  const copy = async (what: "css" | "icons") => {
    try { await navigator.clipboard.writeText(what === "css" ? css() : icons()); setCopied(what); setTimeout(() => setCopied(""), 1500); } catch {}
  };

  return (
    <div class="create">
      <main class="create-preview" aria-label="Preview">
        <Toaster />
        <header class="create-preview__bar">
          <Text as="span" size="sm" weight="medium">Preview</Text>
          <Button size="sm" variant="secondary" prefix={<Icon name="shuffle" size="sm" />} onClick={() => setOrder(shuffled())}>Shuffle</Button>
        </header>
        <div class="create-preview__scroll">
          <div class="create-grid">
            <For each={order()}>{(i) => {
              const ex = EXAMPLES[i];
              return (
                <section class="create-frame">
                  <Text as="div" size="xs" color="muted" class="create-frame__bar">{ex.title}</Text>
                  <Card padding={ex.padding} class="create-frame__card">{ex.render()}</Card>
                </section>
              );
            }}</For>
          </div>
        </div>
      </main>
      <aside class="create-panel" aria-label="Theme customizer">
        <header class="create-panel__head">
          <h1 class="create-panel__title">Create</h1>
          <Text size="sm" color="muted" class="create-panel__lead">Pick a look. Every example in the preview updates live.</Text>
        </header>
        <div class="create-panel__body">

        <section class="create-group">
          <h2 class="create-group__title">Presets</h2>
          <div class="create-chips">
            <For each={PRESETS}>{(p) => (
              <Button size="sm" variant="secondary" onClick={() => { update(p.theme); setIconLibrary(PRESET_ICONS[p.name] ?? DEFAULT_ICON_LIBRARY); }}>{p.name}</Button>
            )}</For>
            <Button size="sm" variant="ghost" prefix={<Icon name="dices" size="sm" />} onClick={() => {
              update(randomTheme());
              setIconLibrary(ICON_LIBRARIES[Math.floor(Math.random() * ICON_LIBRARIES.length)].id);
            }}>Random</Button>
          </div>
        </section>

        <section class="create-group">
          <h2 class="create-group__title" id="create-base-title">Base color</h2>
          <ToggleGroup aria-labelledby="create-base-title" variant="outline" size="sm" value={theme().base}
            onChange={(v) => typeof v === "string" && update({ base: v })} items={BASES.map((b) => ({ value: b.name, label: b.name }))} />
        </section>

        <section class="create-group">
          <h2 class="create-group__title" id="create-accent-title">Accent</h2>
          <div class="create-swatches" role="group" aria-labelledby="create-accent-title">
            <For each={ACCENTS}>{(a) => (
              <Toggle size="sm" title={a.name} aria-label={a.name} pressed={theme().accent === a.value} onClick={() => update({ accent: a.value })}>
                <span class="create-swatch" style={{ background: a.value }} />
              </Toggle>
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
          <h2 class="create-group__title" id="create-icons-title">Icons</h2>
          {/* Each option shows the library's name and a preview row drawn in that library. */}
          <ToggleGroup class="create-iconlibs" aria-labelledby="create-icons-title" orientation="vertical" variant="outline" value={iconLibraryId()}
            onChange={(v) => typeof v === "string" && setIconLibrary(v)}
            items={ICON_LIBRARIES.map((lib) => ({
              value: lib.id,
              label: (
                <span class="create-iconlib">
                  <span>{lib.name}</span>
                  <span class="create-iconlib__preview" aria-hidden="true">
                    <Show when={sets()[lib.id]} fallback={<For each={ICON_PREVIEW}>{() => <span class="create-iconlib__dot" />}</For>}>
                      {(set) => <IconProvider set={set()}><For each={ICON_PREVIEW}>{(n) => <Icon name={n} size="sm" />}</For></IconProvider>}
                    </Show>
                  </span>
                </span>
              ),
            }))} />
        </section>

        <section class="create-group">
          <h2 class="create-group__title">Export</h2>
          <CodeBlock class="create-code" role="group" aria-label="Generated CSS" filename="theme.css" code={css()} />
          <Text size="xs" color="muted" class="create-hint">Paste into a stylesheet loaded after the library CSS.</Text>
          <CodeBlock class="create-code" role="group" aria-label="Icon library setup" filename="App.tsx" code={icons()} />
          <Text size="xs" color="muted" class="create-hint">
            {iconLibraryId() === DEFAULT_ICON_LIBRARY
              ? "Lucide ships with the library; nothing to set up."
              : `Wrap your app root once; every component then draws ${iconLibrary().name} icons (${iconLibrary().license}).`}
          </Text>
        </section>
        </div>

        <footer class="create-panel__foot">
          <Button size="sm" onClick={() => copy("css")}>{copied() === "css" ? "Copied" : "Copy CSS"}</Button>
          <Show when={iconLibraryId() !== DEFAULT_ICON_LIBRARY}>
            <Button size="sm" variant="secondary" onClick={() => copy("icons")}>{copied() === "icons" ? "Copied" : "Copy icons"}</Button>
          </Show>
          <Button size="sm" variant="ghost" class="create-panel__reset" onClick={() => { update(DEFAULT_THEME); setIconLibrary(DEFAULT_ICON_LIBRARY); }}>Reset</Button>
          <span class="create-sr" role="status" aria-live="polite">{copied() === "css" ? "CSS copied to clipboard" : copied() === "icons" ? "Icon setup copied to clipboard" : ""}</span>
        </footer>
      </aside>
    </div>
  );
}
