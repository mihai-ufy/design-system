import { createEffect, createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Avatar.css";

export interface AvatarProps {
  /** Image URL. Falls back to initials when missing or failing to load. */
  src?: string;
  /** Accessible name; also used to derive initials. */
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "square";
  /** Override derived initials. */
  fallback?: JSX.Element;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Avatar showing the image once it has loaded, and initials (or `fallback`) before that or when it fails. */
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
      class={["ds-avatar", `ds-avatar--${props.size ?? "md"}`, props.shape === "square" && "ds-avatar--square"]}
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

export function AvatarGroup(props: { children: JSX.Element }) {
  return <div class="ds-avatar-group" role="group">{props.children}</div>;
}
