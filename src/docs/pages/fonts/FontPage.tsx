import { For, Show, createEffect, createMemo, createSignal, onSettled } from "solid-js";
import { PageShell } from "../../PageShell";
import { href } from "../../router";
import { Badge, Button, Card, CodeBlock, CollapseGroup, Note, Select, Slider, Snippet, Tabs, Textarea, Toggle, KeyboardInput } from "../../../index";
import { FONTS, GLYPH_GROUPS, fontById, type FontId } from "./fonts";
import "./fonts.css";

const SAMPLE = "The quick brown fox jumps over the lazy dog";

export function FontPage(props: { id: FontId }) {
  const font = () => fontById(props.id);
  const [variant, setVariant] = createSignal<string | null>(null);
  const activeVariant = () => font().variants?.find((v) => v.value === variant()) ?? font().variants?.[0];
  const family = () => activeVariant()?.family ?? font().family;

  const [text, setText] = createSignal(SAMPLE);
  const [weight, setWeight] = createSignal(400);
  const [size, setSize] = createSignal(56);
  const [spacing, setSpacing] = createSignal(0);
  const [italic, setItalic] = createSignal(false);
  const [guides, setGuides] = createSignal(true);
  const [glyphView, setGlyphView] = createSignal("solid");
  const [selected, setSelected] = createSignal("G");

  const heroStyle = () => ({ "font-family": family(), "font-weight": font().weightRange ? 500 : 400 });
  const m = () => font().metrics;
  // Guide positions: measure the real baseline and font size so guides sit exactly on the glyph metrics.
  const [geo, setGeo] = createSignal({ base: 0, px: 0 });
  let heroText!: HTMLDivElement;
  let marker!: HTMLSpanElement;
  const measure = () => setGeo({ base: heroText.offsetTop + marker.offsetTop, px: parseFloat(getComputedStyle(heroText).fontSize) });
  onSettled(() => {
    measure();
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });
  const guideTop = (v: number, upm = 1000) => `${geo().base - (v / upm) * geo().px}px`;
  const guidePct = (v: number) => `${((m()[0] - v) / (m()[0] - m()[3])) * 100}%`;

  createEffect(family, () => { document.fonts.ready.then(() => marker && measure()); });
  const glyphs = createMemo(() => GLYPH_GROUPS.flatMap(([, g]) => [...g]));

  return (
    <PageShell title={font().name} section="Fonts">
      <div class="fp">
        <div class="fp__top">
          <Tabs
            variant="secondary" aria-label="Geist families" value={props.id}
            onChange={(v) => { location.hash = href(fontById(v as FontId).path); }}
            items={FONTS.map((f) => ({ value: f.id, label: <span style={{ "font-family": f.family }}>{f.id[0].toUpperCase() + f.id.slice(1)}</span> }))}
          />
          <a class="fp__get" href="#install"><Button variant="primary" shape="pill" size="sm" suffix={<span aria-hidden="true">↓</span>}>Get it</Button></a>
        </div>

        <Show when={font().isNew}>
          <Note tone="info" class="fp__new"><Badge tone="solid" size="sm">New</Badge> {font().name} is now available</Note>
        </Show>

        <section class="fp__hero" aria-label={`${font().name} specimen`}>
          <div class="fp__heroBox">
            <div class="fp__heroText" ref={heroText} style={heroStyle()}>Geist.<span class="fp__baseline" ref={marker} /></div>
            <Show when={guides()}>
              <For each={m()}>{(v, i) => (
                <div class="fp__guide" style={{ top: guideTop(v) }}>
                  <span class="fp__guideTag">{v}</span>
                </div>
              )}</For>
            </Show>
          </div>
          <div class="fp__heroTools">
            <Show when={font().variants}>
              <Select size="sm" label="Variant" value={activeVariant()!.value} options={font().variants!.map((v) => ({ value: v.value, label: v.label }))} onChange={(v) => setVariant(v)} />
            </Show>
            <Toggle variant="outline" size="sm" pressed={guides()} onChange={setGuides}>Metrics</Toggle>
          </div>
        </section>

        <h2>About {font().name}</h2>
        <p class="fp__lead">{font().tagline} {font().use}</p>
        <div class="fp__stats">
          <For each={font().stats}>{([label, value]) => (
            <div class="fp__stat"><strong style={{ "font-family": family() }}>{value}</strong><span>{label}</span></div>
          )}</For>
        </div>

        <h2>The family</h2>
        <div class="fp__family">
          <For each={FONTS}>{(f) => (
            <a href={href(f.path)} class="fp__familyLink" aria-current={f.id === props.id ? "page" : undefined}>
              <Card variant={f.id === props.id ? "default" : "muted"} interactive padding="md">
                <div class="fp__aa" style={{ "font-family": f.variants?.[0].family ?? f.family }}>Aa</div>
                <strong>{f.name}</strong>
                <span>{f.tagline}</span>
              </Card>
            </a>
          )}</For>
        </div>

        <div class="fp__story">
          <p>At Vercel, we’ve developed Geist, a typeface specifically designed for developers and designers. We began by creating a monospace version that prioritized readability and seamlessly integrated into coding environments.</p>
          <p>Geist embodies our design principles of simplicity, minimalism, and speed, drawing inspiration from the renowned Swiss design movement.</p>
          <blockquote style={{ "font-family": family() }}>Geist truly represents the coding and design spirit within Vercel’s creative community.</blockquote>
        </div>

        <h2>Glyph inspector</h2>
        <div class="fp__inspector">
          <div class="fp__inspectorSide">
            <Tabs variant="secondary" size="sm" value={glyphView()} onChange={setGlyphView} aria-label="Inspector view"
              items={[{ value: "solid", label: "Solid" }, { value: "anchors", label: "Anchors" }]} />
            <div class="fp__big" style={{ "font-family": family() }}>
              <span>{selected()}</span>
              <Show when={glyphView() === "anchors"}>
                <For each={m()}>{(v) => <i class="fp__guide fp__guide--sm" style={{ top: guidePct(v) }} />}</For>
              </Show>
            </div>
            <dl class="fp__meta">
              <dt>Cap height</dt><dd>{m()[0]}</dd>
              <dt>x-height</dt><dd>{m()[1]}</dd>
              <dt>Baseline</dt><dd>{m()[2]}</dd>
              <dt>Descender</dt><dd>{m()[3]}</dd>
              <dt>Code point</dt><dd>U+{selected().codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}</dd>
            </dl>
          </div>
          <div class="fp__glyphs" style={{ "font-family": family() }} role="listbox" aria-label="Glyphs">
            <For each={glyphs()}>{(g) => (
              <button type="button" role="option" aria-selected={selected() === g ? "true" : "false"} class="fp__glyph" title={`U+${g.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`} onClick={() => setSelected(g)}>{g}</button>
            )}</For>
          </div>
        </div>

        <h2>Playground</h2>
        <Card padding="lg">
          <div class="fp__controls">
            <Show when={font().variants}>
              <Select size="sm" label="Variant" value={activeVariant()!.value} options={font().variants!.map((v) => ({ value: v.value, label: v.label }))} onChange={(v) => setVariant(v)} />
            </Show>
            <Show when={font().weightRange}>
              <Slider label="Weight" showValue min={font().weightRange![0]} max={font().weightRange![1]} step={1} value={weight()} onChange={setWeight} />
            </Show>
            <Slider label="Size" showValue min={12} max={160} value={size()} onChange={setSize} format={(v) => `${v}px`} />
            <Slider label="Spacing" showValue min={-10} max={30} value={spacing()} onChange={setSpacing} format={(v) => `${v / 100}em`} />
            <Show when={font().id === "sans" || font().id === "mono"}>
              <Toggle variant="outline" size="sm" pressed={italic()} onChange={setItalic}>Italic</Toggle>
            </Show>
          </div>
          <div
            class="fp__play" aria-live="off"
            style={{ "font-family": family(), "font-size": `${size()}px`, "letter-spacing": `${spacing() / 100}em`,
              "font-weight": font().weightRange ? weight() : 400, "font-style": italic() ? "italic" : "normal" }}
          >{text() || " "}</div>
          <Textarea label="Preview text" rows={2} value={text()} onInput={(e) => setText(e.currentTarget.value)} />
        </Card>

        <Show when={font().weightRange}>
          <h2>Weights</h2>
          <div class="fp__weights">
            <For each={font().weights}>{([name, value]) => (
              <div class="fp__weightRow">
                <span class="fp__weightName">{name} <code>{value}</code></span>
                <span class="fp__weightSample" style={{ "font-family": family(), "font-weight": value }}>Design with precision</span>
              </div>
            )}</For>
          </div>
        </Show>
        <Show when={font().variants}>
          <h2>Variants</h2>
          <div class="fp__variants">
            <For each={font().variants}>{(v) => (
              <Card variant="muted" padding="md">
                <div class="fp__aa" style={{ "font-family": v.family }}>Ag</div>
                <div class="fp__variantText" style={{ "font-family": v.family }}>Ship it 0123</div>
                <strong>{v.label}</strong>
              </Card>
            )}</For>
          </div>
        </Show>

        <h2 id="install">How to install</h2>
        <p class="fp__lead">Geist is open source under the SIL Open Font License 1.1.</p>
        <Snippet text="npm i geist" />
        <CodeBlock language="tsx" filename="app/layout.tsx" code={importCode(font().npm, font().id)} />
        <CollapseGroup type="single" items={[
          { value: "next", title: "Use with Next.js", content: <p>Import the font from <code>{font().npm}</code> and put its <code>variable</code> class name on the <code>&lt;html&gt;</code> element.</p> },
          { value: "google", title: "Use from Google Fonts", content: <p>{font().id === "serif" ? "Geist Serif is only on npm and GitHub for now." : <>Load <code>{font().name}</code> from Google Fonts with <code>next/font/google</code>.</>}</p> },
          { value: "zip", title: "Get the zip", content: <p>Download the font files from the <a href="https://github.com/vercel/geist-font/releases/latest" target="_blank" rel="noreferrer">latest GitHub release</a>.</p> },
        ]} />
        <p class="fp__hint">Tip: press <KeyboardInput>Tab</KeyboardInput> through the glyph grid, then <KeyboardInput>Enter</KeyboardInput> to inspect one.</p>
      </div>
    </PageShell>
  );
}

function importCode(npm: string, id: FontId) {
  const name = id === "sans" ? "GeistSans" : id === "mono" ? "GeistMono" : id === "serif" ? "GeistSerif" : "GeistPixelSquare";
  const mod = id === "pixel" ? "geist/font/pixel" : npm;
  return `import { ${name} } from "${mod}";\n\nexport default function Layout({ children }) {\n  return (\n    <html className={${name}.variable}>\n      <body>{children}</body>\n    </html>\n  );\n}`;
}
