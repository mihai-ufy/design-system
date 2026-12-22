import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import { Badge, CodeBlock, Toggle, ToggleGroup, Button, Select, Text } from "../../../../packages/core/src/index";
import { ICON_LIBRARIES } from "../../../../packages/icons/src/icons/index";;
import { createCopy } from "../../../../packages/core/src/components/createCopy";
import { iconLibraryId, setIconLibrary } from "../../iconLibrary";
import { BLOCKS, CATEGORIES, type BlockEntry } from "./registry";
import "./Blocks.css";

const VIEWPORTS = { desktop: "100%", tablet: "768px", mobile: "390px" } as const;
type Viewport = keyof typeof VIEWPORTS;

function BlockFrame(props: { block: BlockEntry }) {
  const [view, setView] = createSignal<"preview" | "code">("preview");
  const [vp, setVp] = createSignal<Viewport>("desktop");
  const [copied, copy, failed] = createCopy();
  // Mount a block only once it nears the viewport: 60 live blocks at once make the page heavy.
  const [seen, setSeen] = createSignal(typeof IntersectionObserver === "undefined");
  let stage: HTMLDivElement | undefined;
  onSettled(() => {
    if (!stage || seen()) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(stage);
    return () => io.disconnect();
  });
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
          <Button size="sm" variant="secondary" onClick={() => copy(props.block.code)}>{failed() ? "Copy failed" : copied() ? "Copied" : "Copy code"}</Button>
        </div>
      </header>
      <Show when={view() === "preview"} fallback={<CodeBlock class="blocks__code" code={props.block.code} language="tsx" filename={`${props.block.id}.tsx`} />}>
        <div ref={stage} class="blocks__stage" style={{ "--blocks-h": `${props.block.meta.height ?? 480}px` }}>
          <div class="blocks__viewport" style={{ width: VIEWPORTS[vp()] }} data-viewport={vp()}>
            <Show when={seen()}><props.block.component /></Show>
          </div>
        </div>
      </Show>
    </section>
  );
}

// Static: BLOCKS never changes at runtime.
const COUNTS = new Map<string, number>([["All", BLOCKS.length]]);
for (const b of BLOCKS) COUNTS.set(b.meta.category, (COUNTS.get(b.meta.category) ?? 0) + 1);

export default function BlocksPage() {
  const [category, setCategory] = createSignal("All");
  const list = createMemo(() => (category() === "All" ? BLOCKS : BLOCKS.filter((b) => b.meta.category === category())));
  let bar!: HTMLDivElement, filters!: HTMLElement, items!: HTMLDivElement;
  // Deep in a long list, a shorter one would leave the reader past its end: when the list's start is above the
  // sticky bar, scroll it back up to just under the bar (the bar on wide screens, the chips row on phones).
  const pick = (c: string) => {
    const sticky = getComputedStyle(bar).display === "contents" ? filters : bar;
    const under = sticky.getBoundingClientRect().bottom + parseFloat(getComputedStyle(sticky).marginBottom);
    const top = items.getBoundingClientRect().top;
    if (top < under) window.scrollBy(0, top - under);
    setCategory(c);
  };
  return (
    <div class="blocks">
      <header class="blocks__hero">
        <h1>Blocks</h1>
        <Text color="muted">Ready-made sections and full pages built only from this design system's components. Preview them at any width, then copy the code.</Text>
      </header>
      <div ref={bar} class="blocks__bar">
        <nav ref={filters} class="blocks__filters" aria-label="Block categories">
          <For each={["All", ...CATEGORIES]}>{(c) => (
            <Toggle variant="outline" pressed={category() === c} onClick={() => pick(c)}>
              {c} <span class="blocks__chip-count">{COUNTS.get(c) ?? 0}</span>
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
      <div ref={items} class="blocks__list">
        <For each={list()}>{(b) => <BlockFrame block={b} />}</For>
      </div>
    </div>
  );
}
