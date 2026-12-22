import { createEffect, createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Avatar.css";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Modal. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}`). As in Modal. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** A non-blank string, or undefined: a whitespace-only or non-string value names nothing. As in ButtonGroup. */
const usableText = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
/** A known size, or "md": an unknown size drew a class with no stylesheet. As in Text. */
const sizeOf = (value: unknown): (typeof SIZES)[number] =>
  typeof value === "string" && (SIZES as readonly string[]).includes(value) ? (value as (typeof SIZES)[number]) : "md";

export interface AvatarProps {
  /** Image URL. Falls back to initials when missing or failing to load. */
  src?: string;
  /** Accessible name; also used to derive initials. */
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "square";
  /** Override derived initials. */
  fallback?: JSX.Element;
  /** Class for the root element. */
  class?: string;
  /** Tooltip text (e.g. the full name next to initials). */
  title?: string;
}

export interface AvatarGroupProps {
  children: JSX.Element;
  /** Class for the root element. */
  class?: string;
  /** Accessible name of the group (e.g. "Assignees"). */
  "aria-label"?: string;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  // First code point, not first UTF-16 unit: an astral first letter (an emoji name) would otherwise be a lone surrogate.
  const first = [...(parts[0] ?? "")][0] ?? "";
  const last = parts.length > 1 ? [...parts[parts.length - 1]][0] : "";
  return (first + last).toUpperCase();
}

/** Avatar showing the image once it has loaded, and initials (or `fallback`) before that or when it fails. */
export function Avatar(props: AvatarProps) {
  const [status, setStatus] = createSignal<"loading" | "loaded" | "error">("loading");
  let img: HTMLImageElement | undefined;
  // A non-string or blank name reads as no name (it used to throw in initials); a blank or non-string src reads as
  // no image, so no empty/numbered <img> is drawn. As in Modal for the class.
  const nameOf = () => (typeof props.name === "string" ? props.name : "");
  const srcOf = () => usableText(props.src);
  // A new src starts over (no src: straight to the fallback); an image already in the cache may have finished before
  // its load listener ran.
  createEffect(() => srcOf(), (src) => {
    setStatus(!src ? "error" : img?.isConnected && img.complete && img.naturalWidth > 0 ? "loaded" : "loading");
  });
  return (
    <span
      class={["ds-avatar", `ds-avatar--${sizeOf(props.size)}`, props.shape === "square" && "ds-avatar--square", cleanClass(props.class)]}
      title={usableText(props.title)}
      role="img"
      aria-label={usableText(nameOf())}
    >
      <Show when={srcOf() && status() !== "error"}>
        <img
          ref={(el) => { img = el; }}
          class="ds-avatar__image"
          src={srcOf()}
          alt=""
          style={status() === "loaded" ? undefined : { display: "none" }}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      </Show>
      <Show when={status() !== "loaded"}>
        <span class="ds-avatar__fallback">
          {/* A blank/boolean fallback reads as no override: initials draw instead of an empty box. Derived
              initials stay on one line (see .ds-avatar__initials): at xs a covered avatar's padding shrank
              the box below two letters, stacking them on two lines. */}
          {hasContent(props.fallback) ? props.fallback : <span class="ds-avatar__initials">{initials(nameOf())}</span>}
        </span>
      </Show>
    </span>
  );
}

export function AvatarGroup(props: AvatarGroupProps) {
  return (
    <Show when={hasContent(props.children)}>
      <div class={["ds-avatar-group", cleanClass(props.class)]} role="group" aria-label={usableText(props["aria-label"])}>{props.children}</div>
    </Show>
  );
}
