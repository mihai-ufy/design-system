import { createEffect, createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Avatar.css";

export interface AvatarProps {
  /**
   * Image URL. The image stays hidden, behind the initials, until it loads; it is removed if it fails. A new src starts
   * over; an empty one counts as none.
   */
  src?: string;
  /**
   * Accessible name: the `aria-label` of the `role="img"` root (the `<img>` itself has `alt=""`). The initials are the
   * first letters of its first and last words, uppercased ("Ada Lovelace" gives "AL").
   */
  name: string;
  /** 20, 24, 32, 40 or 64px square; the initials are 40% of that. Default "md". */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** "square" has 8px corners (`--ds-radius-panel`). Default "circle". */
  shape?: "circle" | "square";
  /** Shown instead of the initials (e.g. "+2" in a group); text is shown in capitals. Default: the initials of `name`. */
  fallback?: JSX.Element;
  /** Added to the root span's classes. Avatar takes no other attributes. */
  class?: string;
  /** Tooltip text (`title` on the root), e.g. the full name next to the initials. */
  title?: string;
}

export interface AvatarGroupProps {
  /** The avatars; each after the first overlaps the one before by `--ds-space-2`, with a 2px ring of the surface color. */
  children: JSX.Element;
  /** Added to the root div's classes. */
  class?: string;
  /** Accessible name of the `role="group"` div (e.g. "Assignees"). AvatarGroup takes no other attributes. */
  "aria-label"?: string;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/**
 * A `role="img"` span named by `name`, showing the image once it has loaded, and the initials (or `fallback`) before
 * that, without a src or when it fails.
 */
export function Avatar(props: AvatarProps) {
  const [status, setStatus] = createSignal<"loading" | "loaded" | "error">("loading");
  let img: HTMLImageElement | undefined;
  // A new src starts over (no src: straight to the fallback); an image already in the cache may have finished before
  // its load listener ran.
  createEffect(() => props.src, (src) => {
    setStatus(!src ? "error" : img?.isConnected && img.complete && img.naturalWidth > 0 ? "loaded" : "loading");
  });
  return (
    <span
      class={["ds-avatar", `ds-avatar--${props.size ?? "md"}`, props.shape === "square" && "ds-avatar--square", props.class]}
      title={props.title}
      role="img"
      aria-label={props.name}
    >
      <Show when={props.src && status() !== "error"}>
        <img
          ref={(el) => { img = el; }}
          class="ds-avatar__image"
          src={props.src}
          alt=""
          style={status() === "loaded" ? undefined : { display: "none" }}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      </Show>
      <Show when={status() !== "loaded"}>
        <span class="ds-avatar__fallback">{props.fallback ?? initials(props.name)}</span>
      </Show>
    </span>
  );
}

/** A `role="group"` row of overlapping avatars. */
export function AvatarGroup(props: AvatarGroupProps) {
  return <div class={["ds-avatar-group", props.class]} role="group" aria-label={props["aria-label"]}>{props.children}</div>;
}
