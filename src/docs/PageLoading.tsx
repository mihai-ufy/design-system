import { For, Show } from "solid-js";
import { Skeleton } from "../../packages/core/src/components/Skeleton";
import { NAV, type NavItem } from "./nav";

/**
 * Placeholder for a docs page whose code is still loading. It shows the real title and section
 * (both known from the route) above a skeleton of the usual page body, so the layout stays put
 * when the page arrives. It fades in after a short delay, so fast loads show no flash.
 */
export function PageLoading(props: { route: NavItem; wide?: boolean }) {
  const section = () => NAV.find((s) => s.items.includes(props.route))?.title;
  const status = () => <span class="doc-sr" role="status">Loading {props.route.title}…</span>;
  return (
    <Show
      when={!props.wide}
      fallback={
        <div class="docs-loading docs-loading--wide" aria-busy="true">
          {status()}
          <Skeleton shape="rect" width="38%" height={32} />
          <Skeleton width="60%" />
          <div class="docs-loading__chips">
            <For each={[72, 96, 64, 88, 80]}>{(w) => <Skeleton shape="rect" width={w} height={30} />}</For>
          </div>
          <For each={[0, 1]}>
            {() => (
              <div class="docs-loading__frame">
                <Skeleton width="24%" />
                <Skeleton shape="rect" height={360} />
              </div>
            )}
          </For>
        </div>
      }
    >
      <article class="docs-page docs-loading" aria-busy="true">
        {status()}
        <header class="docs-page__header">
          <div class="docs-page__heading">
            <h1 class="docs-page__title">{props.route.title}</h1>
            <Show when={section()}>{(s) => <p class="docs-page__crumb">{s()}</p>}</Show>
          </div>
          <div class="docs-loading__tools">
            <Skeleton shape="rect" width={28} height={28} />
            <Skeleton shape="rect" width={28} height={28} />
          </div>
        </header>
        <div class="docs-loading__lines">
          <Skeleton width="100%" />
          <Skeleton width="92%" />
          <Skeleton width="64%" />
        </div>
        <Skeleton class="docs-loading__heading" width="28%" />
        <Skeleton shape="rect" height={180} />
        <Skeleton class="docs-loading__heading" width="22%" />
        <div class="docs-loading__lines">
          <Skeleton width="86%" />
          <Skeleton width="48%" />
        </div>
        <Skeleton shape="rect" height={120} />
      </article>
    </Show>
  );
}
