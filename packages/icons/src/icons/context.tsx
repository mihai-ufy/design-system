import { createContext, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { lucideBase } from "./glyphs";
import type { IconDef, IconName, IconSet } from "./types";

export interface ResolvedIcon { def: IconDef; set: IconSet }

// The default is Lucide without its glyphs: components bring the glyphs they draw as fallbacks
// (see ./glyphs), so nothing here pulls in the whole Lucide map.
const IconContext = /* @__PURE__ */ createContext<() => IconSet>(() => lucideBase);

/** The active set as provided: at the root that is `lucideBase`, whose glyphs come from fallbacks. */
export function useProvidedIconSet(): () => IconSet {
  return useContext(IconContext);
}

export interface IconProviderProps {
  /** A whole set (e.g. `tabler` from "@neaguio/design-system-icons/sets/tabler"). Defaults to the parent set. */
  set?: IconSet;
  /** Per-icon overrides layered on top of the set; values are SVG markup or Solid components. */
  icons?: Partial<Record<IconName, IconDef>>;
  children?: JSX.Element;
}

/**
 * Swap the icons every component draws. Nest providers to override a subtree;
 * `icons` patches individual glyphs without replacing the set.
 */
export function IconProvider(props: IconProviderProps) {
  const parent = useProvidedIconSet();
  const value = () => {
    const base = props.set ?? parent();
    return props.icons ? { ...base, icons: { ...base.icons, ...props.icons } } : base;
  };
  return <IconContext value={value}>{props.children}</IconContext>;
}

/** The set's own glyph, else `fallback` drawn as a Lucide glyph, so a partial set never renders blank. */
export function resolveGlyph(set: IconSet, name: IconName, fallback: IconDef | undefined): ResolvedIcon {
  const def = set.icons[name];
  if (def !== undefined) return { def, set };
  return { def: fallback ?? "", set: lucideBase };
}
