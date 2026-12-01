import { Image } from "@kobalte/core/image";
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

/** Avatar with image and initials fallback, built on Kobalte Image. */
export function Avatar(props: AvatarProps) {
  return (
    <Image
      class={`ds-avatar ds-avatar--${props.size ?? "md"}${props.shape === "square" ? " ds-avatar--square" : ""}`}
      role="img"
      aria-label={props.name}
    >
      <Image.Img class="ds-avatar__image" src={props.src} alt="" />
      <Image.Fallback class="ds-avatar__fallback">{props.fallback ?? initials(props.name)}</Image.Fallback>
    </Image>
  );
}

export function AvatarGroup(props: { children: JSX.Element }) {
  return <div class="ds-avatar-group" role="group">{props.children}</div>;
}
