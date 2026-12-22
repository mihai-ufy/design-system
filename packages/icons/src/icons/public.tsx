import type { JSX } from "@solidjs/web";
import { Icon as GlyphIcon } from "./Icon";
import { useProvidedIconSet, type ResolvedIcon } from "./context";
import { lucideBase } from "./glyphs";
import { lucide } from "./sets/lucide";
import type { IconName, IconSet } from "./types";

// The public icon API. Any name can reach it, so it falls back to the whole Lucide map; importing
// any of these bundles all of Lucide. Components use ./Icon with per-glyph fallbacks instead.

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface IconProps {
  /** Semantic name (Lucide vocabulary); the active `IconProvider` set decides the glyph. */
  name: IconName;
  /** Token size (`--ds-icon-size-*`) or a px number. Default "md" (20px); "xs" is 14px. */
  size?: IconSize | number;
  /** Accessible name. Omit for decorative icons (they get aria-hidden). */
  label?: string;
  class?: string;
  style?: JSX.CSSProperties;
}

/** Renders a semantic icon from the active set (Lucide by default). Inherits color through currentColor. */
export function Icon(props: IconProps) {
  return <GlyphIcon {...props} fallback={lucide.icons[props.name]} />;
}

/** Accessor for the active icon set (Lucide unless an `IconProvider` says otherwise). */
export function useIconSet(): () => IconSet {
  const provided = useProvidedIconSet();
  // The root set is Lucide's metadata alone (glyphs arrive as fallbacks): fill it in, under any overrides.
  return () => {
    const set = provided();
    if (set === lucideBase) return lucide;
    return set.id === lucide.id ? { ...set, icons: { ...lucide.icons, ...set.icons } } : set;
  };
}

/** Look up an icon in the active set, falling back to Lucide so a partial custom set never renders blank. */
export function resolveIcon(set: IconSet, name: IconName): ResolvedIcon {
  const def = set.icons[name];
  if (def !== undefined) return { def, set };
  return { def: lucide.icons[name] ?? "", set: lucide };
}
