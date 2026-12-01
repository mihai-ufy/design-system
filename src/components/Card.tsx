import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export function Card(props: { title?: string; children: JSX.Element }) {
  return (
    <section class="ds-card">
      <Show when={props.title}><h3 class="ds-card__title">{props.title}</h3></Show>
      {props.children}
    </section>
  );
}
