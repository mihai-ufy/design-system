import "./KeyboardInput.css";
import { createMemo, omit, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface KeyboardInputProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Key combo rendered as one <kbd> per key, e.g. ["⌘", "K"]. Overrides children. */
  keys?: string[];
  size?: "sm" | "md";
}

/** Only the keys that can draw a cap: strings with something in them, trimmed, first occurrence wins. */
function cleanKeys(keys: unknown): string[] {
  if (!Array.isArray(keys)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of keys) {
    if (typeof k !== "string") continue;
    const key = k.trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  return out;
}

/** Children that draw nothing: blank text, an empty array of blank text, or no children at all. */
function hasChildren(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasChildren);
  return true;
}

export function KeyboardInput(props: KeyboardInputProps) {
  const rest = omit(props, "keys", "size", "class", "children");
  // An unknown size has no stylesheet; fall back to md, as the base .ds-kbd rule draws it.
  const size = createMemo(() => (props.size === "sm" ? "sm" : "md"));
  const keys = createMemo(() => cleanKeys(props.keys));
  const cls = () => ["ds-kbd", `ds-kbd--${size()}`, props.class];
  return (
    <Show
      when={keys().length > 0}
      fallback={
        <Show when={hasChildren(props.children)}>
          <kbd {...rest} class={cls()}>
            {props.children}
          </kbd>
        </Show>
      }
    >
      <span {...rest} class="ds-kbd-group">
        <For each={keys()}>{(k) => <kbd class={cls()}>{k}</kbd>}</For>
      </span>
    </Show>
  );
}
