import { Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ROUTES } from "./nav";
import { href, path } from "./router";
import { toMarkdown } from "./toMarkdown";
import { Icon } from "../../packages/icons/src/icons";
import { createCopy } from "../../packages/core/src/components/createCopy";
import "./kit/kit.css";

/**
 * Documentation page: section eyebrow, title, one-line description, "View as markdown" toggle and prev/next links.
 * The body gets the shared prose styles (`.docs-prose`); build it from the docs kit (`src/docs/kit`).
 */
export function PageShell(props: { title: string; section: string; description?: JSX.Element; children?: JSX.Element }) {
  let body: HTMLDivElement | undefined;
  // Markdown of the page body while "View as markdown" is on, otherwise null.
  const [md, setMd] = createSignal<string | null>(null);
  const showMd = () => md() !== null;
  const [copied, copy] = createCopy();
  const index = createMemo(() => ROUTES.findIndex((r) => r.path === path()));
  const prev = () => (index() > 0 ? ROUTES[index() - 1] : undefined);
  const next = () => (index() >= 0 ? ROUTES[index() + 1] : undefined);
  const toggle = () => {
    if (showMd()) return setMd(null);
    setMd(body ? toMarkdown(body, props.title) : "");
  };
  // docs.css mirrors these svgs in RTL, so "previous" keeps pointing toward the start edge.
  const arrow = (dir: "prev" | "next") => <Icon name={dir === "prev" ? "chevron-left" : "chevron-right"} size="xs" />;
  const pager = (dir: "prev" | "next") => {
    const item = () => (dir === "prev" ? prev() : next());
    const label = dir === "prev" ? "Previous page" : "Next page";
    return (
      <Show when={item()} fallback={<span class="docs-page__nav-btn" aria-disabled="true" aria-label={label}>{arrow(dir)}</span>}>
        {(it) => (
          <a class="docs-page__nav-btn" href={href(it().path)} aria-label={`${label}: ${it().title}`} title={it().title}>
            {arrow(dir)}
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
          <Show when={showMd()}>
            <button type="button" class="docs-page__md-btn" onClick={() => copy(md() ?? "")}>{copied() ? "Copied" : "Copy"}</button>
          </Show>
          <button type="button" class="docs-page__md-btn" aria-pressed={showMd() ? "true" : "false"} onClick={toggle}>
            {showMd() ? "View page" : "View as markdown"}
          </button>
          <span class="docs-page__pager">{pager("prev")}{pager("next")}</span>
        </div>
      </header>
      <Show when={showMd()}>
        <pre class="docs-page__md" dir="ltr"><code>{md()}</code></pre>
      </Show>
      <div ref={body} class="docs-prose" hidden={showMd()}>{props.children}</div>
    </article>
  );
}
