import { For, Show, createSignal, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Popover } from "../../components/Popover";
import { createCopy } from "../../components/Snippet";
import { highlight, type Lang } from "./highlight";
import "./kit.css";

/**
 * Docs kit: the shared building blocks every docs page is made of.
 *
 *   <PageShell title description section>
 *     <Section title description>            h2 + one line of context
 *       <Example code={`<Button />`}>         centred preview + collapsible code
 *     <Section title="API reference">
 *       <PropsTable rows={[...]} />           Prop | Type | Default (description behind ⓘ)
 *     <Section title="Guidelines"><DoDont do={[...]} dont={[...]} /></Section>
 *
 * Page CSS files should only hold layout that is specific to a demo; spacing, headings, prose, tables and
 * code panels come from here.
 */

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export interface SectionProps {
  /** Heading text; also the anchor id unless `id` is given. */
  title: string;
  id?: string;
  /** One short sentence under the heading. Say what the reader is looking at, not everything about it. */
  description?: JSX.Element;
  children?: JSX.Element;
}

/** Top level page section: h2 with an anchor, optional one-line description, then content. */
export function Section(props: SectionProps) {
  const id = () => props.id ?? slug(props.title);
  return (
    <section class="doc-section" aria-labelledby={id()}>
      <h2 id={id()} class="doc-section__title">{props.title}</h2>
      <Show when={props.description}><p class="doc-section__desc">{props.description}</p></Show>
      {props.children}
    </section>
  );
}

/** Second level section (h3), e.g. one subcomponent inside "API reference". */
export function SubSection(props: SectionProps) {
  const id = () => props.id ?? slug(props.title);
  return (
    <div class="doc-subsection">
      <h3 id={id()} class="doc-subsection__title">{props.title}</h3>
      <Show when={props.description}><p class="doc-section__desc">{props.description}</p></Show>
      {props.children}
    </div>
  );
}

export interface CodeProps {
  code: string;
  lang?: Lang;
  /** Optional label shown above the code (file name, "Terminal"…). */
  title?: string;
  class?: string;
}

function CopyButton(props: { code: string }) {
  const [copied, copy] = createCopy();
  return (
    <button type="button" class="doc-code__copy" aria-label={copied() ? "Copied" : "Copy code"} title="Copy" onClick={() => copy(props.code)}>
      <Show when={copied()} fallback={
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M10.5 5V3.5A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5H5" /></svg>
      }>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.5 3 3 7-7" /></svg>
      </Show>
    </button>
  );
}

/**
 * Standalone highlighted code block with a copy button (imports, setup, CSS, shell commands).
 * Code always reads left to right (`dir="ltr"` on the `<pre>`); the title and copy button follow the page direction.
 */
export function Code(props: CodeProps) {
  const code = () => props.code.replace(/^\n+|\s+$/g, "");
  return (
    <div class={["doc-code", props.class]}>
      <Show when={props.title}><div class="doc-code__title">{props.title}</div></Show>
      <CopyButton code={code()} />
      <pre class="doc-code__pre" dir="ltr" tabindex="0"><code>{highlight(code(), props.lang ?? "tsx")}</code></pre>
    </div>
  );
}

export interface ExampleProps {
  /** Source shown in the collapsible code panel under the preview. Omit for a preview only. */
  code?: string;
  lang?: Lang;
  children: JSX.Element;
  /** Main axis of the preview: a wrapping row (default) or a centred column. */
  layout?: "row" | "column";
  /** "center" (default) centres the demo in the canvas; "stretch" lets it use the full width (forms, tables, lists). */
  align?: "center" | "stretch";
  /** Canvas padding: "md" (default), "sm" or "none" (for edge-to-edge demos such as tables or sidebars). */
  padding?: "none" | "sm" | "md";
  /** Minimum canvas height in px. Default 220; use a larger value for overlays that open in place. */
  minHeight?: number;
  /** Extra class on the canvas, for page-specific demo layout. */
  class?: string;
  /** Accessible name for the preview region (defaults to "Preview"). */
  label?: string;
}

/** A live preview on a quiet canvas, with its source folded underneath (shadcn-style "View code"). */
export function Example(props: ExampleProps) {
  const [open, setOpen] = createSignal(false);
  const id = createUniqueId();
  const code = () => (props.code ?? "").replace(/^\n+|\s+$/g, "");
  // Short snippets are shown whole; longer ones fold to a few lines behind "View code".
  const foldable = () => code().split("\n").length > 4;
  const expanded = () => open() || !foldable();
  return (
    <div class="doc-example">
      <div
        role="group"
        aria-label={props.label ?? "Preview"}
        class={["doc-example__preview", props.class]}
        data-layout={props.layout ?? "row"}
        data-align={props.align ?? "center"}
        data-padding={props.padding ?? "md"}
        style={{ "min-height": `${props.minHeight ?? 220}px` }}
      >
        {props.children}
      </div>
      <Show when={code()}>
        <div class="doc-example__code" data-open={expanded() ? "true" : "false"} data-foldable={foldable() ? "true" : "false"}>
          <Show when={expanded()}><CopyButton code={code()} /></Show>
          <pre id={id} class="doc-code__pre" dir="ltr" tabindex={expanded() ? "0" : "-1"}><code>{highlight(code(), props.lang ?? "tsx")}</code></pre>
          <Show when={foldable()}>
            <div class="doc-example__fold" data-md="skip">
              <button type="button" class="doc-example__toggle" aria-expanded={open() ? "true" : "false"} aria-controls={id} onClick={() => setOpen(!open())}>
                {open() ? "Hide code" : "View code"}
              </button>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
}

/** One prop: [name, type, default, description]. Use "-" for "no default". */
export type PropRow = [name: string, type: string, defaultValue: string, description?: JSX.Element];

/**
 * Props table with three columns (Prop, Type, Default) that scrolls sideways instead of wrapping.
 * The description sits behind an info button next to the prop name; "View as markdown" still exports it.
 */
export function PropsTable(props: { rows: PropRow[]; label?: string }) {
  return (
    <div class="doc-props" tabindex="0" role="region" aria-label={props.label ?? "Props"}>
      <table class="doc-props__table" data-md-desc="Description">
        <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th></tr></thead>
        <tbody>
          <For each={props.rows}>{(r) => (
            <tr data-desc={typeof r[3] === "string" ? r[3] : undefined}>
              <td class="doc-props__name">
                <code>{r[0]}</code>
                <Show when={r[3]}>
                  <span data-md="skip">
                    <Popover
                      triggerClass="doc-props__info"
                      placement="bottom-start"
                      title={<code>{r[0]}</code>}
                      trigger={<><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25" /><path d="M8 7.25V11" /><circle cx="8" cy="5" r="0.6" fill="currentColor" stroke="none" /></svg><span class="doc-sr">About {r[0]}</span></>}
                    >
                      {r[3]}
                    </Popover>
                  </span>
                </Show>
              </td>
              <td class="doc-props__type"><code>{r[1]}</code></td>
              <td class="doc-props__default">{r[2] === "-" || r[2] === "" ? <span class="doc-props__none">-</span> : <code>{r[2]}</code>}</td>
            </tr>
          )}</For>
        </tbody>
      </table>
    </div>
  );
}

/** Do / Don't guidance as two side-by-side cards (stacked on narrow screens). Keep each item to one line. */
export function DoDont(props: { do: JSX.Element[]; dont: JSX.Element[] }) {
  const card = (kind: "do" | "dont", items: JSX.Element[]) => (
    <div class="doc-dodont__card" data-kind={kind}>
      <p class="doc-dodont__label">
        <Show when={kind === "do"} fallback={
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>
        }>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.5 3 3 7-7" /></svg>
        </Show>
        {kind === "do" ? "Do" : "Don't"}
      </p>
      <ul><For each={items}>{(it) => <li>{it}</li>}</For></ul>
    </div>
  );
  return <div class="doc-dodont">{card("do", props.do)}{card("dont", props.dont)}</div>;
}

export interface DocTableProps {
  /** Column headings. */
  columns: JSX.Element[];
  /** Rows of cells. Alternatively pass `<tr>` elements as children (e.g. from a `<For>`). */
  rows?: JSX.Element[][];
  children?: JSX.Element;
  /** Let long cell text wrap instead of scrolling sideways (prose-heavy tables). */
  wrap?: boolean;
  label?: string;
}

/** Generic docs table (tokens, keyboard shortcuts, comparisons) with the same look as `PropsTable`. Scrolls sideways when narrow. */
export function DocTable(props: DocTableProps) {
  return (
    <div class="doc-props" tabindex="0" role="region" aria-label={props.label ?? "Table"}>
      <table class="doc-props__table doc-table" data-wrap={props.wrap ? "true" : undefined}>
        <thead><tr><For each={props.columns}>{(c) => <th scope="col">{c}</th>}</For></tr></thead>
        <tbody>
          <Show when={props.rows} fallback={props.children}>
            <For each={props.rows}>{(r) => <tr><For each={r}>{(c) => <td>{c}</td>}</For></tr>}</For>
          </Show>
        </tbody>
      </table>
    </div>
  );
}
