import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import { Badge, CodeBlock, Toggle, ToggleGroup, Button, Select, Text, ICON_LIBRARIES } from "../../../index";
import { iconLibraryId, setIconLibrary } from "../../iconLibrary";
import { BLOCKS, CATEGORIES, type BlockEntry } from "./registry";
import "./Blocks.css";

const VIEWPORTS = { desktop: "100%", tablet: "768px", mobile: "390px" } as const;
type Viewport = keyof typeof VIEWPORTS;

function BlockFrame(props: { block: BlockEntry }) {
  const [view, setView] = createSignal<"preview" | "code">("preview");
  const [vp, setVp] = createSignal<Viewport>("desktop");
  const [copied, setCopied] = createSignal(false);
  // Mount a block only once it nears the viewport: 60 live blocks at once make the page heavy.
  const [seen, setSeen] = createSignal(typeof IntersectionObserver === "undefined");
  let stage: HTMLDivElement | undefined;
  onSettled(() => {
    if (!stage || seen()) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(stage);
    return () => io.disconnect();
  });
  const copy = async () => {
    try { await navigator.clipboard.writeText(props.block.code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  return (
    <section class="blocks__item" id={props.block.id} aria-labelledby={`${props.block.id}-title`}>
      <header class="blocks__item-head">
        <div class="blocks__item-title">
          <h2 id={`${props.block.id}-title`}>{props.block.meta.title}</h2>
          <Badge>{props.block.meta.category}</Badge>
          <Text as="span" size="sm" color="muted">{props.block.meta.description}</Text>
        </div>
        <div class="blocks__item-tools">
          <Show when={view() === "preview"}>
            <ToggleGroup
              class="blocks__viewport-toggle"
              aria-label="Viewport"
              size="sm"
              variant="outline"
              value={vp()}
              onChange={(v) => v && setVp(v as Viewport)}
              items={[
                { value: "desktop", label: "Desktop" },
                { value: "tablet", label: "Tablet" },
                { value: "mobile", label: "Mobile" },
              ]}
            />
          </Show>
          <ToggleGroup
            aria-label="View"
            size="sm"
            variant="outline"
            value={view()}
            onChange={(v) => v && setView(v as "preview" | "code")}
            items={[{ value: "preview", label: "Preview" }, { value: "code", label: "Code" }]}
          />
          <Button size="sm" variant="secondary" onClick={copy}>{copied() ? "Copied" : "Copy code"}</Button>
        </div>
      </header>
      <Show when={view() === "preview"} fallback={<CodeBlock class="blocks__code" code={props.block.code} language="tsx" filename={`${props.block.file}.tsx`} />}>
        <div ref={stage} class="blocks__stage" style={{ "--blocks-h": `${props.block.meta.height ?? 480}px` }}>
          <div class="blocks__viewport" style={{ width: VIEWPORTS[vp()] }} data-viewport={vp()}>
            <Show when={seen()}><props.block.component /></Show>
          </div>
        </div>
      </Show>
    </section>
  );
}

export default function BlocksPage() {
  const [category, setCategory] = createSignal("All");
  const list = createMemo(() => (category() === "All" ? BLOCKS : BLOCKS.filter((b) => b.meta.category === category())));
  const counts = createMemo(() => {
    const m = new Map<string, number>([["All", BLOCKS.length]]);
    for (const b of BLOCKS) m.set(b.meta.category, (m.get(b.meta.category) ?? 0) + 1);
    return m;
  });
  return (
    <div class="blocks">
      <header class="blocks__hero">
        <h1>Blocks</h1>
        <Text color="muted">Ready-made sections and full pages built only from this design system's components. Preview them at any width, then copy the code.</Text>
      </header>
      <div class="blocks__bar">
        <nav class="blocks__filters" aria-label="Block categories">
          <For each={["All", ...CATEGORIES]}>{(c) => (
            <Toggle variant="outline" pressed={category() === c} onClick={() => setCategory(c)}>
              {c} <span class="blocks__chip-count">{counts().get(c) ?? 0}</span>
            </Toggle>
          )}</For>
        </nav>
        {/* Docs-wide preference (shared with Create and the Icons page): every preview redraws with the chosen library. */}
        <div class="blocks__icons">
          <Select
            label="Icons"
            size="sm"
            value={iconLibraryId()}
            onChange={(v) => v && setIconLibrary(v)}
            options={ICON_LIBRARIES.map((l) => ({ value: l.id, label: l.name }))}
          />
        </div>
      </div>
      <div class="blocks__list">
        <For each={list()}>{(b) => <BlockFrame block={b} />}</For>
      </div>
    </div>
  );
}
