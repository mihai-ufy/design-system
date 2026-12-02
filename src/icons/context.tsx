import { createContext, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { lucide } from "./sets/lucide";
import type { IconDef, IconName, IconSet } from "./types";

export interface ResolvedIcon { def: IconDef; set: IconSet }

const IconContext = createContext<() => IconSet>(() => lucide);

/** Accessor for the active icon set (Lucide unless an `IconProvider` says otherwise). */
export function useIconSet(): () => IconSet {
  return useContext(IconContext);
}

export interface IconProviderProps {
  /** A whole set (e.g. `tabler` from "@mihai-ufy/design-system/icons/tabler"). Defaults to the parent set. */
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
  const parent = useIconSet();
  const value = () => {
    const base = props.set ?? parent();
    return props.icons ? { ...base, icons: { ...base.icons, ...props.icons } } : base;
  };
  return <IconContext value={value}>{props.children}</IconContext>;
}

/** Look up an icon in the active set, falling back to Lucide so a partial custom set never renders blank. */
export function resolveIcon(set: IconSet, name: IconName): ResolvedIcon {
  const def = set.icons[name];
  if (def !== undefined) return { def, set };
  return { def: lucide.icons[name] ?? "", set: lucide };
}
