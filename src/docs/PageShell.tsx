import { Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ROUTES } from "./nav";
import { href, path } from "./router";
import { toMarkdown } from "./toMarkdown";
import { createCopy } from "../components/Snippet";
import "./kit/kit.css";

/**
 * Documentation page: section eyebrow, title, one-line description, "View as markdown" toggle and prev/next links.
 * The body gets the shared prose styles (`.docs-prose`); build it from the docs kit (`src/docs/kit`).
 */
export function PageShell(props: { title: string; section: string; description?: JSX.Element; children?: JSX.Element }) {
  let body: HTMLDivElement | undefined;
  const [md, setMd] = createSignal<string | null>(null);
  const [copied, copyText] = createCopy();
  const index = createMemo(() => ROUTES.findIndex((r) => r.path === path()));
  const prev = () => (index() > 0 ? ROUTES[index() - 1] : undefined);
  const next = () => (index() >= 0 ? ROUTES[index() + 1] : undefined);
  const toggle = () => {
    if (md() !== null) return setMd(null);
    setMd(body ? toMarkdown(body, props.title) : "");
  };
  const arrow = (d: string) => (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
  const pager = (dir: "prev" | "next") => {
    const item = () => (dir === "prev" ? prev() : next());
    const label = dir === "prev" ? "Previous page" : "Next page";
    const d = dir === "prev" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5";
    return (
      <Show when={item()} fallback={<span class="docs-page__nav-btn" aria-disabled="true" aria-label={label}>{arrow(d)}</span>}>
        {(it) => (
          <a class="docs-page__nav-btn" href={href(it().path)} aria-label={`${label}: ${it().title}`} title={it().title}>
            {arrow(d)}
          </a>
        )}
      </Show>
    );
  };
  return (
    <article class="docs-page">
      <header class="docs-page__header">
        <div class="docs-page__heading">
          <p class="docs-page__crumb">{props.section}</p>
          <h1 class="docs-page__title">{props.title}</h1>
          <Show when={props.description}><p class="docs-page__desc">{props.description}</p></Show>
        </div>
        <div class="docs-page__tools">
          <Show when={md() !== null}>
            <button type="button" class="docs-page__md-btn" onClick={() => copyText(md() ?? "")}>{copied() ? "Copied" : "Copy"}</button>
          </Show>
          <button type="button" class="docs-page__md-btn" aria-pressed={md() !== null ? "true" : "false"} onClick={toggle}>
            {md() !== null ? "View page" : "View as markdown"}
          </button>
          <span class="docs-page__pager">{pager("prev")}{pager("next")}</span>
        </div>
      </header>
      <Show when={md() !== null}>
        <pre class="docs-page__md"><code>{md()}</code></pre>
      </Show>
      <div ref={body} class="docs-prose" hidden={md() !== null}>{props.children}</div>
    </article>
  );
}
