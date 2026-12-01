import type { JSX } from "@solidjs/web";

/** Empty documentation page: title + section breadcrumb, content to be added. */
export function PageShell(props: { title: string; section: string; children?: JSX.Element }) {
  return (
    <article class="docs-page">
      <p class="docs-page__crumb">{props.section}</p>
      <h1 class="docs-page__title">{props.title}</h1>
      {props.children}
    </article>
  );
}
