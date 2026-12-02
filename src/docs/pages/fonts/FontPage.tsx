import { For, Show, createEffect, createMemo, createSignal, onSettled } from "solid-js";
import { PageShell } from "../../PageShell";
import { href } from "../../router";
import { Button, Card, CollapseGroup, Select, Slider, Tabs, Textarea, Toggle, KeyboardInput } from "../../../index";
import { Code, Section } from "../../kit";
import { FONTS, GLYPH_GROUPS, WEIGHT_NAMES, familyStack, fontById, fontsourcePackage, googleFontsUrl, type FontFamily, type FontId, type FontSpec } from "./fonts";
import "./fonts.css";

const SAMPLE = "The quick brown fox jumps over the lazy dog";
const LINK_ID = "ds-font-showcase";

/** Load every showcased family from Google Fonts once; browsers only fetch the files a page actually renders. */
function loadFonts() {
  if (document.getElementById(LINK_ID)) return;
  const link = Object.assign(document.createElement("link"), { id: LINK_ID, rel: "stylesheet", href: googleFontsUrl(FONTS.flatMap((f) => f.families)) });
  document.head.append(link);
}

export function FontPage(props: { id: FontId }) {
  const font = () => fontById(props.id);
  const [choice, setChoice] = createSignal<string | null>(null);
  const active = () => font().families.find((f) => f.name === choice()) ?? font().families[0];
  const family = () => familyStack(font(), active());
  const familyOptions = () => font().families.map((f) => ({ value: f.name, label: f.name }));
  const weights = () => active().weights;
  const hasWeights = () => weights().length > 1;

  const [text, setText] = createSignal(SAMPLE);
  const [weightPick, setWeight] = createSignal(400);
  // Keep the chosen weight inside the active family's range when switching families.
  const weight = () => Math.min(weights()[weights().length - 1], Math.max(weights()[0], weightPick()));
  const [size, setSize] = createSignal(56);
  const [spacing, setSpacing] = createSignal(0);
  const [italic, setItalic] = createSignal(false);
  const [guides, setGuides] = createSignal(true);
  const [glyphView, setGlyphView] = createSignal("solid");
  const [selected, setSelected] = createSignal("G");

  const heroStyle = () => ({ "font-family": family(), "font-weight": weights().includes(500) ? 500 : 400 });
  const m = () => active().metrics;
  // Guide positions: measure the real baseline and font size so guides sit exactly on the glyph metrics.
  const [geo, setGeo] = createSignal({ base: 0, px: 0 });
  let heroText!: HTMLDivElement;
  let marker!: HTMLSpanElement;
  const measure = () => setGeo({ base: heroText.offsetTop + marker.offsetTop, px: parseFloat(getComputedStyle(heroText).fontSize) });
  loadFonts();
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
    <PageShell title={font().name} section="Fonts" description={`${font().tagline} ${font().use}`}>
      <div class="fp">
        <div class="fp__top">
          <Tabs
            variant="secondary" aria-label="Font categories" value={props.id}
            onChange={(v) => { location.hash = href(fontById(v as FontId).path); }}
            items={FONTS.map((f) => ({ value: f.id, label: <span style={{ "font-family": familyStack(f, f.families[0]) }}>{f.name}</span> }))}
          />
          {/* The hash router would treat "#install" as a page path, so scroll to the section by hand. */}
          <a class="fp__get" href="#install" onClick={(e) => { e.preventDefault(); document.getElementById("install")?.scrollIntoView(); }}><Button variant="primary" shape="pill" size="sm" suffix={<span aria-hidden="true">↓</span>}>Get it</Button></a>
        </div>

        <section class="fp__hero" aria-label={`${font().name} specimen`}>
          <div class="fp__heroBox">
            <div class="fp__heroText" ref={heroText} style={heroStyle()}>{font().name}.<span class="fp__baseline" ref={marker} /></div>
            <Show when={guides()}>
              <For each={m()}>{(v) => (
                <div class="fp__guide" style={{ top: guideTop(v) }}>
                  <span class="fp__guideTag">{v}</span>
                </div>
              )}</For>
            </Show>
          </div>
          <div class="fp__heroTools">
            <Select size="sm" label="Family" value={active().name} options={familyOptions()} onChange={(v) => setChoice(v)} />
            <Toggle variant="outline" size="sm" pressed={guides()} onChange={setGuides}>Metrics</Toggle>
          </div>
        </section>

        <Section title={`About ${active().name}`} id="about">
        <div class="fp__stats">
          <For each={stats(active())}>{([label, value]) => (
            <div class="fp__stat"><strong style={{ "font-family": family() }}>{value}</strong><span>{label}</span></div>
          )}</For>
        </div>
        </Section>

        <Section title="Families">
        <div class="fp__family">
          <For each={font().families}>{(f) => (
            <Card variant={f.name === active().name ? "default" : "muted"} interactive padding="none" class="fp__familyCard">
              <button type="button" class="fp__pick" aria-pressed={f.name === active().name ? "true" : "false"} onClick={() => setChoice(f.name)}>
                <span class="fp__aa" style={{ "font-family": familyStack(font(), f) }}>Aa</span>
                <strong>{f.name}</strong>
                <span class="fp__by">By {f.by}</span>
              </button>
            </Card>
          )}</For>
        </div>

        <div class="fp__story">
          <p>Each {font().name.toLowerCase()} family here comes from a different company or designer. Pick one above and every specimen on this page switches to it.</p>
          <p>All of them are open source under the SIL Open Font License 1.1. This design system is built with SolidJS and is not affiliated with any of these makers; it only shows their work.</p>
          <blockquote style={{ "font-family": family() }}>{active().note}</blockquote>
        </div>
        </Section>

        <Section title="Glyph inspector" description="Pick a glyph to see its metrics.">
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
        </Section>

        <Section title="Playground" description="Try your own text, size, weight and spacing.">
        <Card padding="lg">
          <div class="fp__controls">
            <Select size="sm" label="Family" value={active().name} options={familyOptions()} onChange={(v) => setChoice(v)} />
            <Show when={hasWeights()}>
              <Slider label="Weight" showValue min={weights()[0]} max={weights()[weights().length - 1]} step={active().variable ? 1 : weights()[1] - weights()[0]} value={weight()} onChange={setWeight} />
            </Show>
            <Slider label="Size" showValue min={12} max={160} value={size()} onChange={setSize} format={(v) => `${v}px`} />
            <Slider label="Spacing" showValue min={-10} max={30} value={spacing()} onChange={setSpacing} format={(v) => `${v / 100}em`} />
            <Show when={active().italic}>
              <Toggle variant="outline" size="sm" pressed={italic()} onChange={setItalic}>Italic</Toggle>
            </Show>
          </div>
          <div
            class="fp__play" aria-live="off"
            style={{ "font-family": family(), "font-size": `${size()}px`, "letter-spacing": `${spacing() / 100}em`,
              "font-weight": weight(), "font-style": italic() && active().italic ? "italic" : "normal" }}
          >{text() || " "}</div>
          <Textarea label="Preview text" rows={2} value={text()} onInput={(e) => setText(e.currentTarget.value)} />
        </Card>
        </Section>

        <Show when={hasWeights()}>
          <Section title="Weights">
          <div class="fp__weights">
            <For each={weights()}>{(value) => (
              <div class="fp__weightRow">
                <span class="fp__weightName">{WEIGHT_NAMES[value]} <code>{value}</code></span>
                <span class="fp__weightSample" style={{ "font-family": family(), "font-weight": value }}>Design with precision</span>
              </div>
            )}</For>
          </div>
          </Section>
        </Show>

        <Section title="Other categories">
        <div class="fp__family">
          <For each={FONTS.filter((f) => f.id !== props.id)}>{(f) => (
            <a href={href(f.path)} class="fp__familyLink">
              <Card variant="muted" interactive padding="md">
                <div class="fp__aa" style={{ "font-family": familyStack(f, f.families[0]) }}>Aa</div>
                <strong>{f.name}</strong>
                <span>{f.tagline}</span>
              </Card>
            </a>
          )}</For>
        </div>
        </Section>

        <Section id="install" title="How to install" description={`${active().name} by ${active().by} is open source under the SIL Open Font License 1.1. Install it from npm through Fontsource.`}>
        <Code lang="bash" code={`npm i ${fontsourcePackage(active())}`} />
        <Code title="src/index.tsx" code={importCode(font(), active())} />
        <CollapseGroup type="single" items={[
          { value: "theme", title: "Use with the theme", content: <p>Set <code>{font().token}</code> to <code>{family()}</code> in your stylesheet, after the design system tokens.</p> },
          { value: "google", title: "Use from Google Fonts", content: <><p>Skip npm and load {active().name} with a stylesheet link:</p><Code lang="text" code={`<link rel="stylesheet" href="${googleFontsUrl([active()])}" />`} /></> },
          { value: "files", title: "Download the files", content: <p>Get the font files from the <a href={`https://fonts.google.com/specimen/${active().name.replace(/ /g, "+")}`} target="_blank" rel="noreferrer">{active().name} page on Google Fonts</a>.</p> },
        ]} />
        </Section>
        <p class="fp__hint">Tip: press <KeyboardInput>Tab</KeyboardInput> through the glyph grid, then <KeyboardInput>Enter</KeyboardInput> to inspect one.</p>
      </div>
    </PageShell>
  );
}

function stats(f: FontFamily): [label: string, value: string][] {
  return [["By", f.by], ["Weights", String(f.weights.length)], ["Italics", f.italic ? "Yes" : "No"], ["License", "OFL 1.1"]];
}

function importCode(font: FontSpec, f: FontFamily) {
  const pkg = fontsourcePackage(f);
  const files = f.weights.filter((w) => w === 400 || w === 700).map((w) => `import "${pkg}/${w}.css";`).join("\n");
  return `${files}\nimport { render } from "@solidjs/web";\nimport App from "./App";\n\n// In your CSS: :root { ${font.token}: ${familyStack(font, f)}; }\nrender(() => <App />, document.getElementById("root")!);`;
}
