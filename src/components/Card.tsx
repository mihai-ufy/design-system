import { Show, type JSX } from "solid-js";

export function Card(props: { title?: string; children: JSX.Element }) {
  return (
    <section class="ds-card">
      <Show when={props.title}><h3 class="ds-card__title">{props.title}</h3></Show>
      {props.children}
    </section>
  );
}
