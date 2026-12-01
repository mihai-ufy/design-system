import "./KeyboardInput.css";
import { omit, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface KeyboardInputProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Key combo rendered as one <kbd> per key, e.g. ["⌘", "K"]. Overrides children. */
  keys?: string[];
  size?: "sm" | "md";
}

export function KeyboardInput(props: KeyboardInputProps) {
  const rest = omit(props, "keys", "size", "class", "children");
  const cls = () => `ds-kbd ds-kbd--${props.size ?? "md"} ${props.class ?? ""}`;
  return props.keys ? (
    <span {...rest} class="ds-kbd-group">
      <For each={props.keys}>{(k) => <kbd class={cls()}>{k}</kbd>}</For>
    </span>
  ) : (
    <kbd {...rest} class={cls()}>{props.children}</kbd>
  );
}
