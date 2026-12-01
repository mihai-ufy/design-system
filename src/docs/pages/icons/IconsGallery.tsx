import { For, Show, createMemo, createSignal, onCleanup, onSettled, untrack } from "solid-js";
import { Badge, Button, CodeBlock, Drawer, ToggleGroup } from "../../../index";
import { ICON_LIBRARIES, ICON_NAMES, Icon, type IconLibrary } from "../../../icons";
import { iconLibraryId, setIconLibrary } from "../../iconLibrary";
import { href } from "../../router";
import { CREATE_PATH } from "../../nav";
import { ICON_COUNTS } from "virtual:icon-catalog";
import { VARIANT_NOTES, componentName, searchIcons, toSolidComponent, toSvg, withSemantic, type Catalog, type CatalogIcon, type SemanticCatalog } from "./catalog";
import "./IconsGallery.css";

/** One lazy chunk per library (see the icon-catalog plugin in vite.config.ts). */
const LOADERS: Record<string, () => Promise<{ default: Catalog }>> = {
  lucide: () => import("virtual:icon-catalog/lucide"),
  tabler: () => import("virtual:icon-catalog/tabler"),
  ph: () => import("virtual:icon-catalog/ph"),
  ri: () => import("virtual:icon-catalog/ri"),
  hugeicons: () => import("virtual:icon-catalog/hugeicons"),
};

const loaded = new Map<string, Promise<SemanticCatalog>>();

/** Loads a library's catalog and semantic set together and marks the design-system tiles. */
function loadLibrary(lib: IconLibrary): Promise<SemanticCatalog> {
  let p = loaded.get(lib.id);
  if (!p) {
    const loader = LOADERS[lib.prefix];
    p = loader
      ? Promise.all([loader(), lib.load()]).then(([m, set]) => withSemantic(m.default, set.icons))
      : Promise.reject(new Error(`No catalog for "${lib.prefix}"`));
    p.catch(() => loaded.delete(lib.id));
    loaded.set(lib.id, p);
  }
  return p;
}

const PAGE = 240;
const fmt = (n: number) => n.toLocaleString("en-US");
const TOTAL = Object.values(ICON_COUNTS).reduce((a, b) => a + b, 0);

/** The raw icon, as the library ships it (its own stroke width), so the tile matches what you copy. */
function Glyph(props: { catalog: Catalog; icon: CatalogIcon; size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} aria-hidden="true"
      viewBox={`0 0 ${props.icon.width ?? props.catalog.width} ${props.icon.height ?? props.catalog.height}`} innerHTML={props.icon.body} />
  );
}

function useCopy() {
  const [copied, setCopied] = createSignal<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      clearTimeout(timer);
      timer = setTimeout(() => setCopied(null), 1500);
    } catch {}
  };
  onCleanup(() => clearTimeout(timer));
  return [copied, copy] as const;
}

type Snippet = "svg" | "solid" | "icon";

function IconDetail(props: { lib: IconLibrary; catalog: Catalog; icon: CatalogIcon; semantic?: string[]; extra?: boolean }) {
  const [copied, copy] = useCopy();
  const [tab, setTab] = createSignal<Snippet>("svg");
  const svg = () => toSvg(props.catalog, props.icon);
  const solid = () => toSolidComponent(props.catalog, props.icon);
  const usage = () => {
    const names = props.semantic ?? [];
    const provider = props.lib.id === "lucide" ? "" : `\n\n// Draw it with ${props.lib.name} app-wide:\nimport { IconProvider } from "design-system";\nimport { ${props.lib.id} } from "design-system/icons/${props.lib.id}";\n<IconProvider set={${props.lib.id}}>…</IconProvider>`;
    return `import { Icon } from "design-system";\n\n${names.map((n) => `<Icon name="${n}" />`).join("\n")}${provider}`;
  };
  // The code view shows the SVG one element per line; Copy SVG and Download keep it on one line.
  const svgLines = () => svg().replace(/></g, ">\n<").split("\n").map((l, i, all) => (i && i < all.length - 1 ? `  ${l}` : l)).join("\n");
  const snippet = () => (tab() === "solid" ? solid() : tab() === "icon" && props.semantic ? usage() : svgLines());
  const download = () => {
    const url = URL.createObjectURL(new Blob([svg()], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${props.icon.name}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  const tabs = () => [
    { value: "svg", label: "SVG" },
    { value: "solid", label: "Solid" },
    ...(props.semantic ? [{ value: "icon", label: "<Icon>" }] : []),
  ];
  return (
    <div class="icons-detail">
      <div class="icons-detail__preview"><Glyph catalog={props.catalog} icon={props.icon} size={96} /></div>
      <div class="icons-detail__head">
        <h2 class="icons-detail__name">{props.icon.name}</h2>
        <p class="icons-detail__meta">{props.lib.name} · {props.lib.license}</p>
        <Show when={props.extra}>
          <p class="icons-detail__meta">Kept by the design system; not in {props.lib.name}'s current catalog (deprecated upstream or derived).</p>
        </Show>
        <Show when={props.icon.aliases?.length}>
          <p class="icons-detail__meta">Also: {props.icon.aliases!.join(", ")}</p>
        </Show>
      </div>
      <Show when={props.semantic}>
        {(names) => (
          <div class="icons-detail__semantic">
            <Badge tone="info">Design system</Badge>
            <span>Drawn for {names().map((n, i) => <>{i ? ", " : ""}<code>{n}</code></>)}</span>
          </div>
        )}
      </Show>
      <div class="icons-detail__sizes" aria-label="Sizes">
        <For each={[14, 16, 20, 24, 32]}>{(s) => (
          <div class="icons-detail__size"><Glyph catalog={props.catalog} icon={props.icon} size={s} /><span>{s}</span></div>
        )}</For>
      </div>
      <div class="icons-detail__actions">
        <Button size="sm" variant="primary" prefix={<Icon name={copied() === "svg" ? "check" : "copy"} size="sm" />} onClick={() => copy("svg", svg())}>
          {copied() === "svg" ? "Copied" : "Copy SVG"}
        </Button>
        <Button size="sm" variant="secondary" prefix={<Icon name={copied() === "solid" ? "check" : "copy"} size="sm" />} onClick={() => copy("solid", solid())}>
          {copied() === "solid" ? "Copied" : "Copy Solid"}
        </Button>
        <Button size="sm" variant="ghost" prefix={<Icon name="download" size="sm" />} onClick={download}>Download</Button>
      </div>
      <ToggleGroup class="icons-detail__tabs" aria-label="Snippet" size="sm" variant="outline" value={tab()} onChange={(v) => v && setTab(v as Snippet)} items={tabs()} />
      <CodeBlock class="icons-detail__code" code={snippet()} language={tab() === "svg" ? "svg" : "tsx"}
        filename={tab() === "solid" ? `${componentName(props.icon.name)}.tsx` : tab() === "svg" ? `${props.icon.name}.svg` : undefined} />
    </div>
  );
}

export default function IconsGallery() {
  const initial = ICON_LIBRARIES.find((l) => l.id === untrack(iconLibraryId)) ?? ICON_LIBRARIES[0];
  const [lib, setLib] = createSignal<IconLibrary>(initial);
  const [data, setData] = createSignal<SemanticCatalog | null>(null);
  const [failed, setFailed] = createSignal(false);
  const [input, setInput] = createSignal("");
  const [query, setQuery] = createSignal("");
  const [only, setOnly] = createSignal<"all" | "semantic">("all");
  const [limit, setLimit] = createSignal(PAGE);
  const [selected, setSelected] = createSignal<CatalogIcon | null>(null);
  const narrow = window.matchMedia("(max-width: 1023px)");
  const [isNarrow, setNarrow] = createSignal(narrow.matches);
  const onNarrow = (e: MediaQueryListEvent) => setNarrow(e.matches);
  narrow.addEventListener("change", onNarrow);
  onCleanup(() => narrow.removeEventListener("change", onNarrow));

  let request = 0;
  const load = (next: IconLibrary) => {
    const mine = ++request;
    loadLibrary(next).then(
      (d) => { if (mine === request) setData(d); },
      () => { if (mine === request) setFailed(true); },
    );
  };
  const show = (next: IconLibrary) => {
    setLib(next);
    setData(null);
    setFailed(false);
    setSelected(null);
    setLimit(PAGE);
    load(next);
  };
  load(initial);

  let debounce: ReturnType<typeof setTimeout> | undefined;
  const onInput = (value: string) => {
    setInput(value);
    clearTimeout(debounce);
    debounce = setTimeout(() => { setQuery(value); setLimit(PAGE); }, 120);
  };
  onCleanup(() => clearTimeout(debounce));

  const semanticOf = (icon: CatalogIcon) => data()?.semantic.get(icon);
  const results = createMemo(() => {
    const d = data();
    if (!d) return [];
    const base = only() === "semantic" ? d.catalog.icons.filter((i) => d.semantic.has(i)) : d.catalog.icons;
    return searchIcons(base, query(), (i) => d.semantic.get(i));
  });
  const visible = createMemo(() => results().slice(0, limit()));
  const more = () => results().length > limit();

  // "/" focuses search; Escape clears the selection.
  let search: HTMLInputElement | undefined;
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    const typing = t.closest("input, textarea, [contenteditable]");
    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); search?.focus(); }
    else if (e.key === "Escape" && t === search && input()) { onInput(""); setQuery(""); }
  };
  document.addEventListener("keydown", onKey);
  onCleanup(() => document.removeEventListener("keydown", onKey));

  // Load the next page when the sentinel nears the viewport (the button stays as a fallback).
  let sentinel: HTMLDivElement | undefined;
  onSettled(() => {
    if (!sentinel || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting) && more()) setLimit((n) => n + PAGE); }, { rootMargin: "600px" });
    io.observe(sentinel);
    return () => io.disconnect();
  });

  const isDefault = () => iconLibraryId() === lib().id;
  const detail = () => {
    const d = data(), icon = selected();
    return d && icon ? { d, icon } : null;
  };

  return (
    <div class="icons-gallery">
      <header class="icons-gallery__hero">
        <h1>Icons</h1>
        <p>
          {fmt(TOTAL)} open-source icons from five libraries. Pick the library the design system draws with, or copy any
          icon as SVG or a Solid component. <a href={href("/foundations/icons")}>How icons work</a>
        </p>
      </header>

      <div class="icons-libs" role="group" aria-label="Icon library">
        <For each={ICON_LIBRARIES}>{(l) => (
          <div class="icons-lib" data-active={lib().id === l.id ? "" : undefined}>
            <button type="button" class="icons-lib__select" aria-pressed={lib().id === l.id ? "true" : "false"} onClick={() => lib().id !== l.id && show(l)}>
              <span class="icons-lib__name">{l.name}</span>
              <span class="icons-lib__count">{fmt(ICON_COUNTS[l.prefix] ?? 0)} icons</span>
            </button>
            <span class="icons-lib__meta">
              <span>{l.license}</span>
              <Show when={iconLibraryId() === l.id}><Badge size="sm" tone="info">Default</Badge></Show>
            </span>
            <a class="icons-lib__link" href={l.homepage} target="_blank" rel="noreferrer" aria-label={`${l.name} website`}>
              <Icon name="external-link" size="xs" />
            </a>
          </div>
        )}</For>
      </div>

      <div class="icons-gallery__bar">
        <label class="icons-search">
          <Icon name="search" size="sm" class="icons-search__icon" />
          <span class="icons-search__label">Search icons</span>
          <input ref={search} type="search" placeholder={`Search ${fmt(data()?.catalog.icons.length ?? ICON_COUNTS[lib().prefix] ?? 0)} ${lib().name} icons…`} value={input()}
            onInput={(e) => onInput(e.currentTarget.value)} autocomplete="off" spellcheck={false} />
          <kbd class="icons-search__kbd" aria-hidden="true">/</kbd>
        </label>
        <ToggleGroup class="icons-gallery__only" aria-label="Show" size="sm" variant="outline" value={only()}
          onChange={(v) => { if (v) { setOnly(v as "all" | "semantic"); setLimit(PAGE); } }}
          items={[{ value: "all", label: "All" }, { value: "semantic", label: `Design system (${ICON_NAMES.length})` }]} />
        <div class="icons-gallery__default">
          <Show when={!isDefault()} fallback={<span class="icons-gallery__is-default"><Icon name="circle-check" size="sm" />{lib().name} is the docs default</span>}>
            <Button size="sm" variant="secondary" onClick={() => setIconLibrary(lib().id)}>Use {lib().name} as default</Button>
          </Show>
        </div>
      </div>

      <p class="icons-gallery__status" aria-live="polite">
        <Show when={data()} fallback={failed() ? "Couldn't load this library." : `Loading ${lib().name}…`}>
          {fmt(results().length)} {results().length === 1 ? "icon" : "icons"}
          {query() ? ` matching “${query()}”` : ""}
          {VARIANT_NOTES[lib().prefix] ? ` · ${VARIANT_NOTES[lib().prefix]}` : ""}
          {" · "}<span class="icons-gallery__legend"><span class="icons-tile__dot" aria-hidden="true" /> in the design-system set</span>
        </Show>
      </p>

      <div class="icons-gallery__body">
        <div class="icons-gallery__main">
          <Show when={data()} fallback={<div class="icons-grid icons-grid--loading" aria-hidden="true"><For each={Array.from({ length: 48 })}>{() => <div class="icons-tile icons-tile--ghost" />}</For></div>}>
            {(d) => (
              <Show when={results().length} fallback={
                <div class="icons-empty">
                  <Icon name="search" size="xl" />
                  <p>No {lib().name} icon matches “{query()}”.</p>
                  <Button size="sm" variant="secondary" onClick={() => { onInput(""); setQuery(""); }}>Clear search</Button>
                </div>
              }>
                <div class="icons-grid">
                  <For each={visible()}>{(icon) => (
                    <button type="button" class="icons-tile" aria-pressed={selected() === icon ? "true" : "false"}
                      title={icon.name} onClick={() => setSelected(selected() === icon && !isNarrow() ? null : icon)}>
                      <Glyph catalog={d().catalog} icon={icon} size={24} />
                      <span class="icons-tile__name">{icon.name}</span>
                      <Show when={semanticOf(icon)}><span class="icons-tile__dot" aria-label="In the design-system set" /></Show>
                    </button>
                  )}</For>
                </div>
              </Show>
            )}
          </Show>
          <div ref={sentinel} class="icons-gallery__more">
            <Show when={more()}>
              <Button variant="secondary" onClick={() => setLimit((n) => n + PAGE)}>
                Load more ({fmt(results().length - limit())} left)
              </Button>
            </Show>
          </div>
        </div>

        <Show when={!isNarrow()}>
          <aside class="icons-gallery__aside" aria-label="Icon details">
            <Show when={detail()} fallback={
              <div class="icons-detail icons-detail--empty">
                <div class="icons-detail__preview"><Icon name="image" size={48} /></div>
                <p>Select an icon to preview it and copy it as SVG or a Solid component.</p>
                <p class="icons-detail__hint">Want the whole design system to use {lib().name}? Use it as the default here, or try it in <a href={href(CREATE_PATH)}>Create</a>.</p>
              </div>
            }>
              {(x) => <IconDetail lib={lib()} catalog={x().d.catalog} icon={x().icon} semantic={semanticOf(x().icon)} extra={x().d.extras.includes(x().icon)} />}
            </Show>
          </aside>
        </Show>
      </div>

      <Show when={isNarrow()}>
        <Drawer side="bottom" open={!!detail()} onOpenChange={(o) => { if (!o) setSelected(null); }} title={selected()?.name ?? ""}>
          <Show when={detail()}>
            {(x) => <IconDetail lib={lib()} catalog={x().d.catalog} icon={x().icon} semantic={semanticOf(x().icon)} extra={x().d.extras.includes(x().icon)} />}
          </Show>
        </Drawer>
      </Show>
    </div>
  );
}
