import type { JSX } from "solid-js";

export function Badge(props: { tone?: "neutral" | "info" | "success" | "danger"; children: JSX.Element }) {
  return <span class={`ds-badge ds-badge--${props.tone ?? "neutral"}`}>{props.children}</span>;
}
